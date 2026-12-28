/** Runs a Quick Tool job in the worker: download → FFmpeg → save the result as a new asset. */
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { assetDto, ingestFile } from "../services/assets";
import { scratchDir, storage } from "../storage";
import { ToolInput, keepRanges, toolById, toolOption } from "../../lib/tools";
import { detectSilences } from "./analyze";
import { FFMPEG, probe } from "./probe";

const H264 = ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
const AAC = ["-c:a", "aac", "-b:a", "192k"];
const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";

/** FFmpeg with progress (0..1 of outSec) and cancel support. */
async function ffmpeg(args: string[], outSec: number, onProgress: (p: number) => Promise<boolean>) {
  const p = spawn(FFMPEG, ["-v", "error", "-nostdin", "-y", "-progress", "pipe:1", ...args], { stdio: ["ignore", "pipe", "pipe"] });
  let err = "";
  let last = 0;
  let canceled = false;
  p.stderr.on("data", (d) => (err = (err + d).slice(-2000)));
  p.stdout.on("data", (d: Buffer) => {
    const m = [...d.toString().matchAll(/out_time_us=(\d+)/g)].pop();
    if (!m || Date.now() - last < 1000) return;
    last = Date.now();
    void onProgress(Math.min(1, Number(m[1]) / 1e6 / Math.max(0.1, outSec))).then((go) => {
      if (!go) {
        canceled = true;
        p.kill("SIGKILL");
      }
    }, () => undefined);
  });
  const code = await new Promise<number | null>((ok, no) => {
    p.on("error", no);
    p.on("close", ok);
  });
  if (canceled) throw new Error("canceled");
  if (code !== 0) throw new Error(err.trim().split("\n").pop() || `FFmpeg stopped (${code})`);
}

export async function runTool(jobId: string) {
  const job = await db.aiJob.findUniqueOrThrow({ where: { id: jobId } });
  const input = ToolInput.parse(job.input);
  const tool = toolById(input.tool)!;
  const opt = (k: string) => toolOption(tool, input.options, k);
  const src = await db.asset.findFirst({ where: { id: input.assetId, ownerId: job.ownerId } });
  if (!src) throw new Error("That file was deleted");
  await db.aiJob.update({ where: { id: jobId }, data: { status: "RUNNING", attempts: { increment: 1 }, progress: 0.03, output: { stage: "Getting your file" } } });
  const dir = scratchDir("tools", jobId);
  const local = await storage().toLocalFile(src.storageKey);
  try {
    const p = await probe(local.path);
    const dur = p.durationSec ?? 0;
    if (!dur) throw new Error("Couldn't read this file's length");
    const start = Math.min(input.start ?? 0, Math.max(0, dur - 0.1));
    const end = Math.max(start + 0.1, Math.min(input.end ?? dur, dur));
    const cut = ["-ss", String(start), "-t", String(end - start)];
    const audio = p.hasAudio ? AAC : [];
    const video = p.hasVideo;
    let ext = video ? "mp4" : "mp3";
    let mime = video ? "video/mp4" : "audio/mpeg";
    let outSec = dur;
    let args: string[];
    let note: string | null = null;

    switch (tool.id) {
      case "silence": {
        if (!p.hasAudio) throw new Error("This video has no sound, so there are no silences to cut");
        const [db_, min, pad] = { soft: [-38, 0.9, 0.2], normal: [-34, 0.55, 0.13], tight: [-30, 0.32, 0.07] }[opt("strength") as "soft" | "normal" | "tight"];
        await db.aiJob.update({ where: { id: jobId }, data: { progress: 0.08, output: { stage: "Listening for pauses" } } });
        const found = await detectSilences(local.path, db_, min);
        const keep = keepRanges(found.map((s) => [s.start, s.end]), dur, pad);
        if (!keep.length) throw new Error("The whole video looks silent");
        outSec = keep.reduce((n, [a, b]) => n + b - a, 0);
        const removed = dur - outSec;
        if (removed < 0.2) throw new Error("No pauses found. Try “Tight”.");
        note = `Removed ${removed.toFixed(1)}s of silence`;
        const expr = keep.map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join("+");
        const graph = path.join(dir, "graph.txt");
        const fps = Math.min(60, Math.round((p.fps ?? 30) * 1000) / 1000 || 30);
        await fs.writeFile(graph, `[0:v]fps=${fps},select='${expr}',setpts=N/${fps}/TB,${EVEN}[v];[0:a]aresample=48000,asetnsamples=480,aselect='${expr}',asetpts=N/SR/TB[a]`);
        args = ["-i", local.path, "-filter_complex_script", graph, "-map", "[v]", "-map", "[a]", ...H264, "-crf", "19", ...AAC];
        break;
      }
      case "resize": {
        const [w, h] = { "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350], "16:9": [1920, 1080] }[opt("aspect") as "9:16" | "1:1" | "4:5" | "16:9"];
        const cover = `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`;
        const graph = opt("fit") === "crop"
          ? `[0:v]${cover},setsar=1[v]`
          : `[0:v]split[a][b];[a]scale=${w / 4}:${h / 4}:force_original_aspect_ratio=increase,crop=${Math.floor(w / 8) * 2}:${Math.floor(h / 8) * 2},boxblur=10:2,eq=brightness=-0.12,scale=${w}:${h}[bg];[b]scale=${w}:${h}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]`;
        args = ["-i", local.path, "-filter_complex", graph, "-map", "[v]", "-map", "0:a:0?", ...H264, "-crf", "20", ...audio];
        break;
      }
      case "audio": {
        if (!p.hasAudio) throw new Error("This file has no sound to clean");
        const nr = { light: 8, normal: 14, strong: 24 }[opt("noise") as "light" | "normal" | "strong"];
        const af = `highpass=f=75,afftdn=nr=${nr}:nf=-32:tn=1,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000`;
        args = video ? ["-i", local.path, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-af", af, ...AAC, "-movflags", "+faststart"] : ["-i", local.path, "-vn", "-af", af, "-c:a", "libmp3lame", "-b:a", "192k"];
        if (video && !/mp4|quicktime/.test(src.mimeType)) args.splice(args.indexOf("copy") - 1, 2, ...H264);
        note = "Noise reduced, volume levelled";
        break;
      }
      case "trim":
        outSec = end - start;
        args = [...cut, "-i", local.path, ...(video ? ["-map", "0:v:0", "-map", "0:a:0?", "-vf", EVEN, ...H264, "-crf", "19", ...audio] : ["-vn", "-c:a", "libmp3lame", "-b:a", "192k"])];
        break;
      case "compress": {
        const [side, crf] = { small: [720, 30], medium: [1080, 27], large: [1920, 23] }[opt("size") as "small" | "medium" | "large"];
        args = ["-i", local.path, "-map", "0:v:0", "-map", "0:a:0?", "-vf", `scale='if(gt(iw,ih),-2,min(iw,${side}))':'if(gt(iw,ih),min(ih,${side}),-2)',${EVEN}`, ...H264, "-crf", String(crf), ...(p.hasAudio ? ["-c:a", "aac", "-b:a", "128k"] : [])];
        break;
      }
      case "speed": {
        const r = Number(opt("rate"));
        outSec = dur / r;
        args = ["-i", local.path, "-map", "0:v:0", "-map", "0:a:0?", "-vf", `setpts=PTS/${r},${EVEN}`, ...(p.hasAudio ? ["-af", `atempo=${r}`] : []), "-r", String(Math.min(60, p.fps || 30)), ...H264, "-crf", "19", ...audio];
        break;
      }
      case "mp3":
        if (!p.hasAudio) throw new Error("This video has no sound");
        ext = "mp3";
        mime = "audio/mpeg";
        args = ["-i", local.path, "-vn", "-c:a", "libmp3lame", "-b:a", "192k"];
        break;
      case "gif": {
        ext = "gif";
        mime = "image/gif";
        outSec = Math.min(8, end - start);
        args = ["-ss", String(start), "-t", String(outSec), "-i", local.path, "-an", "-filter_complex", `[0:v]fps=12,scale=${opt("width")}:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`];
        break;
      }
      default:
        throw new Error("Unknown tool");
    }

    const out = path.join(dir, `out.${ext}`);
    await ffmpeg([...args, out], outSec, async (x) => {
      const r = await db.aiJob.updateMany({ where: { id: jobId, status: "RUNNING" }, data: { progress: 0.1 + x * 0.82, output: { stage: "Working on it" } } });
      return r.count > 0;
    });
    const size = (await fs.stat(out)).size;
    if (tool.id === "compress") note = size < Number(src.sizeBytes) ? `${Math.round((1 - size / Number(src.sizeBytes)) * 100)}% smaller` : "Already small: no space saved";
    const base = src.name.replace(/\.[a-z0-9]{2,4}$/i, "");
    const asset = await ingestFile({ ownerId: job.ownerId, file: out, name: `${base} (${tool.name.toLowerCase()}).${ext}`, mime, source: `tool:${tool.id}`, aiJobId: jobId });
    const output = { stage: "Done", note, before: Number(src.sizeBytes), assets: [assetDto(asset)] };
    await db.aiJob.update({ where: { id: jobId }, data: { status: "SUCCEEDED", progress: 1, output: output as unknown as Prisma.InputJsonValue } });
  } catch (e) {
    if ((e as Error).message === "canceled") return;
    throw e;
  } finally {
    await local.cleanup();
    await fs.rm(dir, { recursive: true, force: true });
  }
}
