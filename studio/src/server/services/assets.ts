import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import type { AssetKind } from "@prisma/client";
import { db } from "../db";
import { chunkedKey, storage, storeFile, scratchDir } from "../storage";
import { readMp4Meta } from "../media/mp4meta";
import { makePoster, probe, waveform } from "../media/probe";

export const MAX_UPLOAD_BYTES = 4 * 1024 ** 3;
export const CHUNK_SIZE = 4 * 1024 * 1024; // stays under proxy / serverless body limits

export function kindForMime(mime: string): AssetKind | null {
  if (mime.startsWith("video/")) return "VIDEO";
  if (mime.startsWith("audio/")) return "AUDIO";
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("font/") || mime === "application/font-woff") return "FONT";
  return null;
}

export function extFor(name: string, mime: string) {
  const ext = path.extname(name).toLowerCase().replace(/[^.a-z0-9]/g, "");
  if (ext) return ext;
  return "." + (mime.split("/")[1] ?? "bin").replace(/[^a-z0-9]/g, "");
}

/**
 * Ingest a local file as an asset: probe metadata, poster frame, waveform, then move to storage.
 * Used by uploads, AI generations and render outputs.
 */
export async function ingestFile(opts: { ownerId: string; file: string; name: string; mime: string; source?: string; aiJobId?: string; meta?: Record<string, unknown>; assetId?: string }) {
  const kind = kindForMime(opts.mime) ?? "OTHER";
  const size = (await fsp.stat(opts.file)).size;
  let meta: Record<string, unknown> = { ...(opts.meta ?? {}) };
  let p = { durationSec: null as number | null, width: null as number | null, height: null as number | null, fps: null as number | null, hasAudio: false };
  if (kind === "VIDEO" || kind === "AUDIO" || kind === "IMAGE") {
    try {
      p = await probe(opts.file);
    } catch (e) {
      if (kind !== "IMAGE") throw new Error(`Could not read media file: ${(e as Error).message.slice(0, 200)}`);
    }
  }
  const fields = {
      ownerId: opts.ownerId,
      kind,
      name: opts.name.slice(0, 200),
      mimeType: opts.mime,
      sizeBytes: BigInt(size),
      storageKey: `pending/${Date.now()}-${Math.random()}`,
      width: p.width,
      height: p.height,
      durationSec: kind === "IMAGE" ? null : p.durationSec,
      fps: p.fps,
      hasAudio: kind === "VIDEO" ? p.hasAudio : kind === "AUDIO" ? true : null,
      source: opts.source ?? "upload",
      aiJobId: opts.aiJobId,
  };
  const asset = opts.assetId
    ? await db.asset.update({ where: { id: opts.assetId }, data: { ...fields, storageKey: undefined, status: "processing" } })
    : await db.asset.create({ data: fields });
  let key = `users/${opts.ownerId}/assets/${asset.id}${extFor(opts.name, opts.mime)}`;
  let posterKey: string | null = null;
  const tmpDir = scratchDir("ingest", asset.id);
  try {
    if (kind === "VIDEO" || kind === "IMAGE") {
      const poster = path.join(tmpDir, "poster.jpg");
      try {
        await makePoster(opts.file, poster, kind === "VIDEO" ? Math.min(0.5, (p.durationSec ?? 1) / 2) : 0);
        posterKey = `users/${opts.ownerId}/assets/${asset.id}.poster.jpg`;
        await storage().putFile(posterKey, poster, "image/jpeg");
      } catch {
        posterKey = null;
      }
    }
    if ((kind === "AUDIO" || (kind === "VIDEO" && p.hasAudio)) && (p.durationSec ?? 0) < 3 * 3600) {
      try {
        meta.waveform = await waveform(opts.file);
      } catch {
        /* waveform is optional */
      }
    }
    key = await storeFile(key, opts.file, opts.mime);
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
  const updated = await db.asset.update({ where: { id: asset.id }, data: { storageKey: key, posterKey, meta: meta as object, status: "ready", error: null } });
  await db.user.update({ where: { id: opts.ownerId }, data: { storageBytes: { increment: BigInt(size) } } });
  return updated;
}

export function assetDto(a: { id: string; kind: string; name: string; mimeType: string; sizeBytes: bigint; width: number | null; height: number | null; durationSec: number | null; fps: number | null; hasAudio: boolean | null; posterKey: string | null; source: string; createdAt: Date; meta?: unknown; status?: string; error?: string | null }) {
  return {
    status: a.status ?? "ready",
    error: a.error ?? null,
    id: a.id,
    kind: a.kind,
    name: a.name,
    mimeType: a.mimeType,
    sizeBytes: Number(a.sizeBytes),
    width: a.width,
    height: a.height,
    durationSec: a.durationSec,
    fps: a.fps,
    hasAudio: a.hasAudio,
    src: `/api/media/${a.id}`,
    poster: a.posterKey ? `/api/media/${a.id}?poster=1` : null,
    source: a.source,
    createdAt: a.createdAt,
    waveform: (a.meta as { waveform?: number[] } | null)?.waveform ?? null,
  };
}
export type AssetDto = ReturnType<typeof assetDto>;

export const partKey = (uploadId: string, index: number) => `uploads/${uploadId}/${index}.part`;

/** Concatenate uploaded parts (stored in the object store) into one local file. */
export async function assembleChunks(uploadId: string, totalChunks: number, outFile: string) {
  const out = fs.createWriteStream(outFile);
  for (let i = 0; i < totalChunks; i++) {
    const r = await storage().read(partKey(uploadId, i));
    await new Promise<void>((resolve, reject) => {
      r.on("error", reject);
      r.on("end", resolve);
      r.pipe(out, { end: false });
    });
  }
  await new Promise<void>((resolve, reject) => out.end((e?: Error | null) => (e ? reject(e) : resolve())));
}

export async function removeChunks(uploadId: string, totalChunks: number) {
  for (let i = 0; i < totalChunks; i++) await storage().remove(partKey(uploadId, i)).catch(() => undefined);
}

/** Where heavy media processing (FFmpeg) runs: inline in the web server, or in the worker (serverless hosts). */
export function ingestMode(): "inline" | "worker" {
  const m = process.env.INGEST_MODE;
  if (m === "inline" || m === "worker") return m;
  return process.env.VERCEL ? "worker" : "inline";
}

export interface ClientMediaInfo { durationSec?: number | null; width?: number | null; height?: number | null; poster?: string | null }

type UploadRow = { id: string; ownerId: string; fileName: string; mimeType: string; totalBytes: bigint; chunkSize: number };

/**
 * Finish an upload without FFmpeg: the parts already in storage become the asset.
 * Metadata comes from the MP4/MOV header, else from what the browser measured.
 * Returns null when neither knows the duration (the worker then has to process it).
 */
export async function quickIngest(s: UploadRow, client: ClientMediaInfo = {}, assetId?: string) {
  const kind = kindForMime(s.mimeType) ?? "OTHER";
  const total = Number(s.totalBytes);
  const storageKey = chunkedKey(`uploads/${s.id}`, s.chunkSize, total);
  const head = kind === "VIDEO" || kind === "AUDIO" ? await readMp4Meta((start, end) => readRange(storageKey, start, end), total).catch(() => null) : null;
  const durationSec = head?.durationSec ?? client.durationSec ?? null;
  if ((kind === "VIDEO" || kind === "AUDIO") && !durationSec) return null;
  let posterKey: string | null = null;
  const m = client.poster?.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
  if (m) {
    posterKey = `users/${s.ownerId}/posters/${s.id}.jpg`;
    await storage().putBuffer(posterKey, Buffer.from(m[1], "base64"), "image/jpeg");
  }
  const data = {
    ownerId: s.ownerId,
    kind,
    name: s.fileName.slice(0, 200),
    mimeType: s.mimeType,
    sizeBytes: s.totalBytes,
    storageKey,
    width: head?.width ?? client.width ?? null,
    height: head?.height ?? client.height ?? null,
    durationSec: kind === "IMAGE" ? null : durationSec,
    fps: head?.fps ?? null,
    hasAudio: kind === "AUDIO" ? true : kind === "VIDEO" ? (head?.hasAudio ?? true) : null,
    ...(posterKey ? { posterKey } : {}),
    status: "ready",
    error: null,
  };
  const asset = assetId ? await db.asset.update({ where: { id: assetId }, data }) : await db.asset.create({ data });
  await db.user.update({ where: { id: s.ownerId }, data: { storageBytes: { increment: s.totalBytes } } });
  return asset;
}

async function readRange(key: string, start: number, end: number) {
  const out: Buffer[] = [];
  for await (const b of await storage().read(key, { start, end })) out.push(b as Buffer);
  return Buffer.concat(out);
}

/** Uploads that finished but were left waiting (worker offline, queue down): make them usable now. */
export async function recoverStuckUploads(ownerId: string) {
  const stuck = await db.asset.findMany({ where: { ownerId, storageKey: { startsWith: "pending/" }, status: { in: ["processing", "failed"] }, createdAt: { lt: new Date(Date.now() - 60_000) } }, take: 5 });
  let fixed = 0;
  for (const a of stuck) {
    const s = await db.uploadSession.findFirst({ where: { assetId: a.id } });
    if (!s || s.receivedChunks.length < s.totalChunks) continue;
    try {
      if (await quickIngest(s, {}, a.id)) fixed++;
    } catch {
      /* parts are gone: leave it as is */
    }
  }
  return fixed;
}

/** Worker side: fill in what the web server couldn't (poster, waveform, exact metadata), or do the whole job. */
export async function processUpload(uploadId: string) {
  const s = await db.uploadSession.findUniqueOrThrow({ where: { id: uploadId } });
  if (!s.assetId) throw new Error("upload has no asset");
  const asset = await db.asset.findUnique({ where: { id: s.assetId } });
  if (!asset) return; // deleted meanwhile
  if (asset.status === "ready") return enrichAsset(asset.id);
  const dir = scratchDir("uploads", uploadId);
  const assembled = path.join(dir, "assembled");
  try {
    await assembleChunks(uploadId, s.totalChunks, assembled);
    await ingestFile({ ownerId: s.ownerId, file: assembled, name: s.fileName, mime: s.mimeType, assetId: s.assetId });
    await removeChunks(uploadId, s.totalChunks);
  } catch (e) {
    await db.asset.update({ where: { id: s.assetId }, data: { status: "failed", error: (e as Error).message.slice(0, 500) } });
    throw e;
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
}

async function enrichAsset(assetId: string) {
  const a = await db.asset.findUniqueOrThrow({ where: { id: assetId } });
  if (a.kind !== "VIDEO" && a.kind !== "AUDIO") return;
  const local = await storage().toLocalFile(a.storageKey);
  const dir = scratchDir("ingest", a.id);
  try {
    const p = await probe(local.path);
    let posterKey = a.posterKey;
    if (a.kind === "VIDEO" && !posterKey) {
      const poster = path.join(dir, "poster.jpg");
      await makePoster(local.path, poster, Math.min(0.5, (p.durationSec ?? 1) / 2)).then(async () => {
        posterKey = `users/${a.ownerId}/assets/${a.id}.poster.jpg`;
        await storage().putFile(posterKey, poster, "image/jpeg");
      }).catch(() => undefined);
    }
    const peaks = p.hasAudio && (p.durationSec ?? 0) < 3 * 3600 ? await waveform(local.path).catch(() => null) : null;
    await db.asset.update({
      where: { id: a.id },
      data: { durationSec: p.durationSec ?? a.durationSec, width: p.width ?? a.width, height: p.height ?? a.height, fps: p.fps ?? a.fps, hasAudio: p.hasAudio, posterKey, meta: { ...((a.meta as object) ?? {}), ...(peaks ? { waveform: peaks } : {}) } },
    });
  } finally {
    await local.cleanup();
    await fsp.rm(dir, { recursive: true, force: true });
  }
}
