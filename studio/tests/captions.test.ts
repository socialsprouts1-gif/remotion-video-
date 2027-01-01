import assert from "node:assert/strict";
import test from "node:test";
import { placeWords } from "../src/lib/ai/captions";
import { basicEditPlan, buildEditDoc } from "../src/lib/ai/auto-edit";
import { builtinStyle } from "../src/lib/ai/edit-styles";

test("caption words stay on the voice and skip pauses", () => {
  const w = placeWords([{ text: "aaaa bbbb cccc dddd", start: 1, end: 5, voiced: [[1, 2], [4, 5]] }]);
  assert.deepEqual(w.map((x) => x.text), ["aaaa", "bbbb", "cccc", "dddd"]);
  assert.deepEqual(w.map((x) => [x.start, x.end].map((n) => Math.round(n * 100) / 100)), [[1, 1.5], [1.5, 2], [4, 4.5], [4.5, 5]]);
});

test("caption words are in order, inside the line, and longer words take longer", () => {
  const w = placeWords([{ text: "Namaste, aap automation — dekhiye!", start: 0, end: 3, voiced: [[0, 0.8], [0.9, 1.7], [2, 3]] }]);
  assert.equal(w.length, 4); // the lone dash isn't a word
  for (const [i, x] of w.entries()) {
    assert.ok(x.end > x.start && x.start >= 0 && x.end <= 3.05);
    if (i) assert.ok(x.start >= w[i - 1].end - 0.06);
  }
  assert.ok(w[2].end - w[2].start > w[1].end - w[1].start);
});

test("emptied or silent lines give no captions", () => {
  assert.deepEqual(placeWords([{ text: "", start: 0, end: 1, voiced: [[0, 1]] }]), []);
  assert.equal(placeWords([{ text: "नमस्ते दोस्तों", start: 0, end: 1, voiced: [] }]).length, 2);
});

test("full length keeps the whole video and no caption word is lost at a cut", () => {
  const text = "welcome back to my channel today i will show you how to automate every customer reply".split(" ");
  const words = text.map((t, i) => ({ text: t, start: i * 0.61 + 0.1, end: i * 0.61 + 0.6 }));
  const source = { assetId: "a", src: "/a", name: "a", durationSec: 12, hasAudio: true, silences: [{ start: 5, end: 6 }], scenes: [], words };
  const style = builtinStyle("reels")!;
  const length = (d: ReturnType<typeof buildEditDoc>) => d.settings.durationInFrames / d.settings.fps;
  const full = buildEditDoc({ plan: basicEditPlan([source], style, 12), style, sources: [source], aspect: "9:16" });
  assert.ok(Math.abs(length(full) - 12) < 0.3, `length ${length(full)}`);
  const shown = full.tracks.find((t) => t.name === "Captions")!.clips.map((c) => (c as { text: string }).text).join(" ");
  assert.equal(shown, text.join(" "));
  // "AI picks" still removes the pause
  const auto = buildEditDoc({ plan: basicEditPlan([source], style, null), style, sources: [source], aspect: "9:16" });
  assert.ok(length(auto) < 11.5);
});
