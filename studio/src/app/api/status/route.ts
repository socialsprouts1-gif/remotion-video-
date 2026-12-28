import { json, route } from "@/server/http";
import { requireUser } from "@/server/auth/session";
import { engineStatus } from "@/server/services/engine";
import { llmConfigured } from "@/server/ai/llm";

/** Is everything needed for edits and exports running? Drives the status lights in the UI. */
export const GET = route(async () => {
  const u = await requireUser();
  const engine = await engineStatus();
  return json({ engine: engine.online, lastSeen: engine.lastSeen, ai: llmConfigured(), captions: !!process.env.ELEVENLABS_API_KEY, admin: u.role === "ADMIN" });
});
