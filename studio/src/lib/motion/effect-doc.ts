import { EFFECTS, defaultParams } from "./effects";
import type { EffectKind } from "../project/schema";
import { newDocument } from "../project/factory";
import { applyCommands } from "../project/ops";

/** A small project showing one motion effect: used for previews and as a starting point. */
export function effectDoc(kind: EffectKind) {
  const base = newDocument({ aspect: "16:9", durationSec: 4 });
  const d = EFFECTS[kind];
  const bgTrack = base.tracks.find((t) => t.kind === "video")!;
  const ovTrack = base.tracks.find((t) => t.kind === "overlay")!;
  return applyCommands(base, [
    ...(d.box || d.blendMode === "screen" || d.blendMode === "overlay" ? [{ op: "addClip" as const, trackId: bgTrack.id, clip: { type: "solid", name: "Background", start: 0, duration: 120, color: "#0b0d12", gradient: { kind: "radial", angle: 0, stops: [["#1b1f2e", 0], ["#07080b", 75]] } } }] : []),
    { op: "addClip" as const, trackId: ovTrack.id, clip: { type: "effect", effect: kind, name: d.label, start: 0, duration: 120, params: defaultParams(kind), blendMode: d.blendMode ?? "normal", transform: d.box ? { width: d.box.width, height: d.box.height } : {} } },
  ]).doc;
}
