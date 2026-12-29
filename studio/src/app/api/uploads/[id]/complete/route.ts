import { z } from "zod";
import fsp from "node:fs/promises";
import path from "node:path";
import { db } from "@/server/db";
import { HttpError, json, route } from "@/server/http";
import { requireUser } from "@/server/auth/session";
import { assembleChunks, assetDto, ingestFile, ingestMode, kindForMime, quickIngest, removeChunks } from "@/server/services/assets";
import { enqueueIngest } from "@/server/queue/queues";
import { scratchDir } from "@/server/storage";

export const maxDuration = 300;

const ClientInfo = z
  .object({
    durationSec: z.number().positive().max(864000).nullable(),
    width: z.number().int().positive().max(20000).nullable(),
    height: z.number().int().positive().max(20000).nullable(),
    poster: z.string().max(400_000).nullable(),
  })
  .partial()
  .catch({});

export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser();
  const { id } = await ctx.params;
  const s = await db.uploadSession.findFirst({ where: { id, ownerId: u.id } });
  if (!s) throw new HttpError(404, "Upload not found");
  if (s.assetId) {
    const a = await db.asset.findUniqueOrThrow({ where: { id: s.assetId } });
    return json({ asset: assetDto(a) });
  }
  const missing = Array.from({ length: s.totalChunks }, (_, i) => i).filter((i) => !s.receivedChunks.includes(i));
  if (missing.length) throw new HttpError(409, `Missing ${missing.length} chunk(s)`, "missing_chunks");

  if (ingestMode() === "worker") {
    // serverless host: the stored parts become the asset right away; the worker adds poster/waveform when it can
    const info = ClientInfo.parse(await req.json().catch(() => ({})));
    const quick = await quickIngest(s, info);
    if (quick) {
      await db.uploadSession.update({ where: { id }, data: { completed: true, assetId: quick.id } });
      await enqueueIngest(id, 2000).catch(() => undefined);
      return json({ asset: assetDto(quick) });
    }
    // unusual container: the worker has to convert it with FFmpeg
    const asset = await db.asset.create({
      data: { ownerId: u.id, kind: kindForMime(s.mimeType) ?? "OTHER", name: s.fileName.slice(0, 200), mimeType: s.mimeType, sizeBytes: s.totalBytes, storageKey: `pending/${id}`, status: "processing" },
    });
    await db.uploadSession.update({ where: { id }, data: { completed: true, assetId: asset.id } });
    try {
      await enqueueIngest(id);
    } catch {
      await db.asset.update({ where: { id: asset.id }, data: { status: "failed", error: "Processing queue unavailable" } });
      throw new HttpError(503, "Processing queue unavailable (check REDIS_URL and the worker).");
    }
    return json({ asset: assetDto(asset) });
  }

  const dir = scratchDir("uploads", id);
  const assembled = path.join(dir, "assembled");
  await assembleChunks(id, s.totalChunks, assembled);
  try {
    const asset = await ingestFile({ ownerId: u.id, file: assembled, name: s.fileName, mime: s.mimeType });
    await db.uploadSession.update({ where: { id }, data: { completed: true, assetId: asset.id } });
    await removeChunks(id, s.totalChunks);
    return json({ asset: assetDto(asset) });
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
});
