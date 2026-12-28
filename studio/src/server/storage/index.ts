/**
 * Object storage abstraction. "local" stores files under STORAGE_DIR (dev / single box);
 * "s3" targets any S3-compatible store (AWS S3, Cloudflare R2, MinIO, Backblaze...).
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { env } from "../env";

export interface Storage {
  putFile(key: string, localPath: string, mime: string): Promise<void>;
  putBuffer(key: string, data: Buffer, mime: string): Promise<void>;
  size(key: string): Promise<number | null>;
  read(key: string, range?: { start: number; end: number }): Promise<Readable>;
  remove(key: string): Promise<void>;
  /** Make the object available as a local file (downloads for remote stores). Call cleanup when done. */
  toLocalFile(key: string): Promise<{ path: string; cleanup: () => Promise<void> }>;
}

function safeKey(key: string) {
  if (key.includes("..") || path.isAbsolute(key)) throw new Error("bad storage key");
  return key;
}

class LocalStorage implements Storage {
  root = path.resolve(env.storageDir);
  p(key: string) {
    return path.join(this.root, safeKey(key));
  }
  async putFile(key: string, localPath: string) {
    await fsp.mkdir(path.dirname(this.p(key)), { recursive: true });
    await fsp.rename(localPath, this.p(key)).catch(async () => {
      await fsp.copyFile(localPath, this.p(key));
      await fsp.rm(localPath, { force: true });
    });
  }
  async putBuffer(key: string, data: Buffer) {
    await fsp.mkdir(path.dirname(this.p(key)), { recursive: true });
    await fsp.writeFile(this.p(key), data);
  }
  async size(key: string) {
    try {
      return (await fsp.stat(this.p(key))).size;
    } catch {
      return null;
    }
  }
  async read(key: string, range?: { start: number; end: number }) {
    return fs.createReadStream(this.p(key), range ? { start: range.start, end: range.end } : undefined);
  }
  async remove(key: string) {
    await fsp.rm(this.p(key), { force: true });
  }
  async toLocalFile(key: string) {
    return { path: this.p(key), cleanup: async () => undefined };
  }
}

/** Env values pasted into hosting dashboards often carry quotes, spaces or line breaks. */
function s3Env(name: string, fallback = "") {
  const v = (process.env[name] ?? "").trim().replace(/^["']|["']$/g, "").replace(/\s+/g, "");
  if (/[^\x21-\x7e]/.test(v)) throw new Error(`${name} contains invalid characters. Re-copy it from your storage provider.`);
  return v || fallback;
}

class S3Storage implements Storage {
  private clientP = import("@aws-sdk/client-s3").then((m) => {
    const endpoint = s3Env("S3_ENDPOINT");
    const accessKeyId = s3Env("S3_ACCESS_KEY_ID");
    const secretAccessKey = s3Env("S3_SECRET_ACCESS_KEY");
    if (!accessKeyId || !secretAccessKey) throw new Error("S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY are not set.");
    return [
      m,
      new m.S3Client({
        region: s3Env("S3_REGION", "auto"),
        endpoint: endpoint || undefined,
        forcePathStyle: !!endpoint,
        credentials: { accessKeyId, secretAccessKey },
        // S3-compatible stores (Supabase, R2, MinIO) don't all accept the SDK's default CRC32 checksum headers
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      }),
    ] as const;
  });
  bucket = s3Env("S3_BUCKET");
  async putFile(key: string, localPath: string, mime: string) {
    const [m, c] = await this.clientP;
    const stat = await fsp.stat(localPath);
    await c.send(new m.PutObjectCommand({ Bucket: this.bucket, Key: safeKey(key), Body: fs.createReadStream(localPath), ContentType: mime, ContentLength: stat.size }));
    await fsp.rm(localPath, { force: true });
  }
  async putBuffer(key: string, data: Buffer, mime: string) {
    const [m, c] = await this.clientP;
    await c.send(new m.PutObjectCommand({ Bucket: this.bucket, Key: safeKey(key), Body: data, ContentType: mime }));
  }
  async size(key: string) {
    const [m, c] = await this.clientP;
    try {
      const r = await c.send(new m.HeadObjectCommand({ Bucket: this.bucket, Key: safeKey(key) }));
      return r.ContentLength ?? null;
    } catch {
      return null;
    }
  }
  async read(key: string, range?: { start: number; end: number }) {
    const [m, c] = await this.clientP;
    const r = await c.send(new m.GetObjectCommand({ Bucket: this.bucket, Key: safeKey(key), Range: range ? `bytes=${range.start}-${range.end}` : undefined }));
    return r.Body as Readable;
  }
  async remove(key: string) {
    const [m, c] = await this.clientP;
    await c.send(new m.DeleteObjectCommand({ Bucket: this.bucket, Key: safeKey(key) }));
  }
  async toLocalFile(key: string) {
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "lumora-"));
    const file = path.join(dir, path.basename(key));
    await pipeline(await this.read(key), fs.createWriteStream(file));
    return { path: file, cleanup: () => fsp.rm(dir, { recursive: true, force: true }) };
  }
}

/**
 * Large files are kept as fixed-size parts and read back as one object (with ranges).
 * That makes finishing an upload instant (nothing to join) and avoids the per-file
 * size limits some stores have (Supabase's free plan: 50 MB per file).
 * Key format: chunked/<totalBytes>/<partSize>/<part key prefix>
 */
export const chunkedKey = (prefix: string, partSize: number, totalBytes: number) => `chunked/${totalBytes}/${partSize}/${prefix}`;
export function parseChunked(key: string) {
  const m = key.match(/^chunked\/(\d+)\/(\d+)\/(.+)$/);
  if (!m) return null;
  const total = Number(m[1]);
  const partSize = Number(m[2]);
  return { total, partSize, prefix: m[3], parts: Math.ceil(total / partSize), part: (i: number) => `${m[3]}/${i}.part` };
}

const PART_SIZE = 32 * 1024 * 1024;
const SINGLE_FILE_LIMIT = 45 * 1024 * 1024;

class ChunkedStorage implements Storage {
  constructor(private base: Storage) {}
  putFile(key: string, localPath: string, mime: string) {
    return this.base.putFile(key, localPath, mime);
  }
  putBuffer(key: string, data: Buffer, mime: string) {
    return this.base.putBuffer(key, data, mime);
  }
  async size(key: string) {
    const c = parseChunked(key);
    if (!c) return this.base.size(key);
    return (await this.base.size(c.part(c.parts - 1))) === null ? null : c.total;
  }
  async read(key: string, range?: { start: number; end: number }) {
    const c = parseChunked(key);
    if (!c) return this.base.read(key, range);
    const { base } = this;
    const start = range?.start ?? 0;
    const end = Math.min(range?.end ?? c.total - 1, c.total - 1);
    return Readable.from(
      (async function* () {
        for (let i = Math.floor(start / c.partSize); i <= Math.floor(end / c.partSize); i++) {
          const from = i * c.partSize;
          const r = await base.read(c.part(i), { start: Math.max(0, start - from), end: Math.min(c.partSize - 1, end - from) });
          for await (const b of r) yield b as Buffer;
        }
      })(),
      { objectMode: false },
    );
  }
  async remove(key: string) {
    const c = parseChunked(key);
    if (!c) return this.base.remove(key);
    for (let i = 0; i < c.parts; i++) await this.base.remove(c.part(i));
  }
  async toLocalFile(key: string) {
    if (!parseChunked(key)) return this.base.toLocalFile(key);
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "lumora-"));
    const file = path.join(dir, "media");
    await pipeline(await this.read(key), fs.createWriteStream(file));
    return { path: file, cleanup: () => fsp.rm(dir, { recursive: true, force: true }) };
  }
}

const g = globalThis as unknown as { storage?: Storage };
export function storage(): Storage {
  g.storage ??= new ChunkedStorage(env.storageDriver === "s3" ? new S3Storage() : new LocalStorage());
  return g.storage;
}

/** Store a local file of any size and return the key to read it back with. Removes the local file. */
export async function storeFile(key: string, localPath: string, mime: string): Promise<string> {
  const total = (await fsp.stat(localPath)).size;
  if (env.storageDriver !== "s3" || total <= SINGLE_FILE_LIMIT) {
    await storage().putFile(key, localPath, mime);
    return key;
  }
  const ck = chunkedKey(key, PART_SIZE, total);
  const c = parseChunked(ck)!;
  const f = await fsp.open(localPath);
  try {
    for (let i = 0; i < c.parts; i++) {
      const buf = Buffer.alloc(Math.min(PART_SIZE, total - i * PART_SIZE));
      await f.read(buf, 0, buf.length, i * PART_SIZE);
      await storage().putBuffer(c.part(i), buf, "application/octet-stream");
    }
  } finally {
    await f.close();
  }
  await fsp.rm(localPath, { force: true });
  return ck;
}

/** Turns an S3 error into a message that says which setting to check. */
export function explainStorageError(e: unknown): string | null {
  const code = (e as { Code?: string; name?: string })?.Code ?? (e as { name?: string })?.name ?? "";
  const hints: Record<string, string> = {
    SignatureDoesNotMatch: "Storage rejected the upload: the secret key or region is wrong. Re-check S3_SECRET_ACCESS_KEY and S3_REGION.",
    InvalidAccessKeyId: "Storage rejected the upload: S3_ACCESS_KEY_ID is not recognised.",
    NoSuchBucket: "Storage bucket not found. Create a bucket with the exact name in S3_BUCKET.",
    EntityTooLarge: "This file is bigger than your storage plan allows.",
    AccessDenied: "Storage denied access. Check the S3 access key's permissions.",
  };
  if (hints[code]) return hints[code];
  if (e instanceof Error && /contains invalid characters|are not set/.test(e.message)) return e.message;
  return null;
}

/** Non-secret view of the storage settings plus a live write test, for diagnosing setup problems. */
export async function checkStorage() {
  const raw = (n: string) => (process.env[n] ?? "").trim().replace(/^["']|["']$/g, "").replace(/\s+/g, "");
  const keyId = raw("S3_ACCESS_KEY_ID");
  const secret = raw("S3_SECRET_ACCESS_KEY");
  const info = {
    driver: env.storageDriver,
    endpoint: raw("S3_ENDPOINT") || null,
    region: raw("S3_REGION") || null,
    bucket: raw("S3_BUCKET") || null,
    accessKeyId: keyId ? `${keyId.slice(0, 4)}… (${keyId.length} characters)` : "not set",
    secretAccessKey: secret ? `set (${secret.length} characters)` : "not set",
  };
  const key = `healthcheck/${Date.now()}.txt`;
  try {
    await storage().putBuffer(key, Buffer.from("ok"), "text/plain");
    await storage().remove(key);
    return { ok: true, ...info, result: "Upload test passed" };
  } catch (e) {
    const code = (e as { Code?: string; name?: string })?.Code ?? (e as Error)?.name;
    return { ok: false, ...info, error: code ?? "Error", result: explainStorageError(e) ?? (e as Error)?.message ?? String(e) };
  }
}

/** Scratch directory for uploads-in-progress and render outputs before they are stored. */
export function scratchDir(...parts: string[]) {
  const dir = path.resolve(env.storageDir, ".scratch", ...parts);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
