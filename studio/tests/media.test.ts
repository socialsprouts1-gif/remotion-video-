import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { keepRanges, toolById, toolOption, ToolInput } from "../src/lib/tools";
import { readMp4Meta } from "../src/server/media/mp4meta";

process.env.STORAGE_DRIVER = "local";
process.env.STORAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "lumora-test-"));

test("keepRanges cuts silences but leaves room around speech", () => {
  assert.deepEqual(keepRanges([[3, 5], [8, 10]], 14, 0.1), [[0, 3.1], [4.9, 8.1], [9.9, 14]]);
  assert.deepEqual(keepRanges([[0, 2]], 5, 0.1), [[1.9, 5]]);
  assert.deepEqual(keepRanges([[4, 5]], 5, 0.1), [[0, 4.1]]);
  assert.deepEqual(keepRanges([[0, 5]], 5, 0.1), []);
  assert.deepEqual(keepRanges([[2, 2.1]], 5, 0.1), [[0, 5]]);
});

test("tool options outside the offered choices fall back to the default", () => {
  const t = toolById("speed")!;
  assert.equal(toolOption(t, { rate: "2" }, "rate"), "2");
  assert.equal(toolOption(t, { rate: "9;rm" }, "rate"), "1.5");
  assert.throws(() => ToolInput.parse({ tool: "nope", assetId: "x" }));
});

test("chunked objects read back as one file, with ranges", async () => {
  const { chunkedKey, storage } = await import("../src/server/storage");
  const data = Buffer.from(Array.from({ length: 25 }, (_, i) => i));
  for (let i = 0; i < 3; i++) await storage().putBuffer(`uploads/u1/${i}.part`, data.subarray(i * 10, i * 10 + 10), "x");
  const key = chunkedKey("uploads/u1", 10, 25);
  const read = async (r?: { start: number; end: number }) => {
    const out: Buffer[] = [];
    for await (const b of await storage().read(key, r)) out.push(b as Buffer);
    return Buffer.concat(out);
  };
  assert.equal(await storage().size(key), 25);
  assert.deepEqual(await read(), data);
  for (const [start, end] of [[0, 0], [5, 14], [9, 10], [20, 24], [0, 999]]) assert.deepEqual(await read({ start, end }), data.subarray(start, end + 1));
  const local = await storage().toLocalFile(key);
  assert.deepEqual(fs.readFileSync(local.path), data);
  await local.cleanup();
  await storage().remove(key);
  assert.equal(await storage().size(key), null);
});

const reader = (file: string) => async (start: number, end: number) => fs.readFileSync(file).subarray(start, end + 1);
test("readMp4Meta matches the file, with the header at the start or the end", async () => {
  for (const flags of [[], ["-movflags", "+faststart"]]) {
    const f = path.join(process.env.STORAGE_DIR!, `m${flags.length}.mp4`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=320x180:r=25:d=2", "-f", "lavfi", "-i", "sine=d=2", "-pix_fmt", "yuv420p", ...flags, f]);
    const m = await readMp4Meta(reader(f), fs.statSync(f).size);
    assert.ok(m && Math.abs(m.durationSec - 2) < 0.1);
    assert.deepEqual([m!.width, m!.height, m!.fps, m!.hasAudio], [320, 180, 25, true]);
  }
  const junk = path.join(process.env.STORAGE_DIR!, "x.bin");
  fs.writeFileSync(junk, Buffer.alloc(500, 7));
  assert.equal(await readMp4Meta(reader(junk), 500), null);
});
