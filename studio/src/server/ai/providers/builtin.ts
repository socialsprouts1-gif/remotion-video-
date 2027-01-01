/** Built-in captions: free speech-to-text on the worker, always available. */
import fs from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { nanoid } from "../../../lib/id";
import { transcribeLocally } from "../../media/speech";
import { scratchDir } from "../../storage";
import { ProviderError, providerFetch, type ProviderAdapter } from "../types";

export const builtin: ProviderAdapter = {
  id: "builtin",
  name: "Lumora",
  website: "https://github.com/k2-fsa/sherpa-onnx",
  envKeys: [],
  configured: () => true,
  models: () => [{ id: "whisper", label: "Built-in captions", capability: "speech-to-text", verified: true, credits: 1 }],
  async submit(_model, input) {
    const src = input.audioUrl ?? input.videoUrl;
    if (!src) throw new ProviderError("An audio or video source is required");
    const dir = scratchDir("speech", nanoid());
    try {
      const file = path.join(dir, "media");
      const res = await providerFetch(src, { timeoutMs: 600_000 });
      await pipeline(Readable.fromWeb(res.body as import("node:stream/web").ReadableStream), fs.createWriteStream(file));
      return { kind: "done", outputs: [{ mime: "application/json", name: "transcript.json", json: { words: await transcribeLocally(file, dir, input.language) } }] };
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
  poll: async () => ({ status: "failed", error: "Built-in captions finish in one step" }),
};
