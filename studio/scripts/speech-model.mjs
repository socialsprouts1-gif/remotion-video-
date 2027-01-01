/**
 * Downloads the free speech-to-text model (Whisper, multilingual) once into the model folder.
 * Used by the Docker build and, if the model is missing, by the worker.
 *   node scripts/speech-model.mjs [turbo|small|base] [folder]
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models";
const SUMS = {
  "sherpa-onnx-whisper-turbo.tar.bz2": "b11acbbcd660b44a8e0df33724feb5aaa709cf65668f2823d59f656312544f22",
  "sherpa-onnx-whisper-small.tar.bz2": "486a46afbb7ba798507190ffe02fea2dd726049af212e774537efac6afb210a6",
  "sherpa-onnx-whisper-base.tar.bz2": "911b2083efd7c0dca2ac3b358b75222660dc09fb716d64fbfc417ba6c99ff3de",
  "silero_vad.onnx": "9e2449e1087496d8d4caba907f23e0bd3f78d91fa552479bb9c23ac09cbb1fd6",
};

const size = ["small", "base"].includes(process.argv[2]) ? process.argv[2] : "turbo";
const dir = path.resolve(process.argv[3] || process.env.SPEECH_MODEL_DIR || "models");
const files = [`${size}-encoder.int8.onnx`, `${size}-decoder.int8.onnx`, `${size}-tokens.txt`];

async function download(name, to) {
  const res = await fetch(`${BASE}/${name}`);
  if (!res.ok || !res.body) throw new Error(`Speech model download failed (${res.status})`);
  const hash = createHash("sha256");
  const tap = new Transform({ transform(c, _e, cb) { hash.update(c); cb(null, c); } });
  await pipeline(Readable.fromWeb(res.body), tap, fs.createWriteStream(to));
  if (hash.digest("hex") !== SUMS[name]) throw new Error(`Speech model download is damaged (${name})`);
}

if (![...files, "silero_vad.onnx"].every((f) => fs.existsSync(path.join(dir, f)))) {
  fs.mkdirSync(dir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(dir, ".get-"));
  try {
    const pack = `sherpa-onnx-whisper-${size}`;
    const tar = path.join(tmp, "m.tar.bz2");
    await Promise.all([download(`${pack}.tar.bz2`, tar), download("silero_vad.onnx", path.join(tmp, "silero_vad.onnx"))]);
    execFileSync("tar", ["xjf", tar, "-C", tmp, ...files.map((f) => `${pack}/${f}`)]);
    // rename last, so a half-finished download is never mistaken for a model
    for (const f of files) fs.renameSync(path.join(tmp, pack, f), path.join(dir, f));
    fs.renameSync(path.join(tmp, "silero_vad.onnx"), path.join(dir, "silero_vad.onnx"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
console.log(`[speech] ${size} model ready in ${dir}`);
