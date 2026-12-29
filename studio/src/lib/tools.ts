/** One-click video tools (FFmpeg, no AI cost). Shared by the UI, the API and the worker. */
import { z } from "zod";

export interface ToolOption { key: string; label: string; choices: { value: string; label: string }[]; default: string }
export interface ToolSpec { id: string; name: string; hint: string; tone: string; input: "VIDEO" | "MEDIA"; options: ToolOption[]; trim?: boolean }

const o = (key: string, label: string, choices: [string, string][], def: string): ToolOption => ({ key, label, choices: choices.map(([value, label]) => ({ value, label })), default: def });

export const TOOLS: ToolSpec[] = [
  { id: "silence", name: "Cut silences", hint: "Removes pauses", tone: "#8b7bff", input: "VIDEO", options: [o("strength", "Strength", [["soft", "Soft"], ["normal", "Normal"], ["tight", "Tight"]], "normal")] },
  { id: "resize", name: "Resize", hint: "Reel, square, wide", tone: "#5ee1ff", input: "VIDEO", options: [o("aspect", "Shape", [["9:16", "9:16"], ["1:1", "1:1"], ["4:5", "4:5"], ["16:9", "16:9"]], "9:16"), o("fit", "Fit", [["blur", "Blur sides"], ["crop", "Fill"]], "blur")] },
  { id: "audio", name: "Clean audio", hint: "Less noise, even volume", tone: "#5effb1", input: "MEDIA", options: [o("noise", "Noise cut", [["light", "Light"], ["normal", "Normal"], ["strong", "Strong"]], "normal")] },
  { id: "trim", name: "Trim", hint: "Keep one part", tone: "#ffb65e", input: "MEDIA", options: [], trim: true },
  { id: "compress", name: "Compress", hint: "Smaller file", tone: "#ff6b9a", input: "VIDEO", options: [o("size", "Size", [["small", "Smallest"], ["medium", "Balanced"], ["large", "Best quality"]], "medium")] },
  { id: "speed", name: "Speed", hint: "Slow or fast", tone: "#ffb65e", input: "VIDEO", options: [o("rate", "Speed", [["0.5", "0.5×"], ["0.75", "0.75×"], ["1.25", "1.25×"], ["1.5", "1.5×"], ["2", "2×"]], "1.5")] },
  { id: "mp3", name: "Get audio", hint: "Video to MP3", tone: "#5effb1", input: "VIDEO", options: [] },
  { id: "gif", name: "Make GIF", hint: "Up to 8 seconds", tone: "#8b7bff", input: "VIDEO", options: [o("width", "Width", [["320", "Small"], ["480", "Medium"], ["640", "Large"]], "480")], trim: true },
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id) ?? null;

export const ToolInput = z.object({
  tool: z.string().refine((id) => !!toolById(id), "Unknown tool"),
  assetId: z.string(),
  options: z.record(z.string().max(20)).default({}),
  start: z.number().min(0).nullable().optional(),
  end: z.number().positive().nullable().optional(),
});
export type ToolInput = z.infer<typeof ToolInput>;

/** Validated option value: anything not offered falls back to the default. */
export function toolOption(t: ToolSpec, options: Record<string, string>, key: string) {
  const spec = t.options.find((x) => x.key === key)!;
  return spec.choices.some((c) => c.value === options[key]) ? options[key] : spec.default;
}

/** The parts to keep once silences are cut (with a little breathing room around speech). */
export function keepRanges(silences: [number, number][], duration: number, pad: number) {
  const out: [number, number][] = [];
  let at = 0;
  for (const [s, e] of silences) {
    const from = s <= 0.05 ? 0 : s + pad;
    const to = e >= duration - 0.05 ? duration : e - pad;
    if (to - from < 0.1) continue;
    if (from - at > 0.1) out.push([at, from]);
    at = to;
  }
  if (duration - at > 0.1) out.push([at, duration]);
  return out;
}
