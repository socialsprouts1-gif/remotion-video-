import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { HttpError, json, route } from "@/server/http";
import { requireUser } from "@/server/auth/session";
import { enqueueAi } from "@/server/queue/queues";
import { rateLimit } from "@/server/rate-limit";
import { ToolInput, toolById } from "@/lib/tools";

/** Start a Quick Tool (FFmpeg in the worker). Free: no AI is involved. */
export const POST = route(async (req: Request) => {
  const u = await requireUser();
  await rateLimit(`tool:${u.id}`, 60, 3600);
  const input = ToolInput.parse(await req.json());
  const tool = toolById(input.tool)!;
  const a = await db.asset.findFirst({ where: { id: input.assetId, ownerId: u.id, status: "ready" } });
  if (!a) throw new HttpError(404, "Pick one of your files first");
  if (a.kind !== "VIDEO" && !(tool.input === "MEDIA" && a.kind === "AUDIO")) throw new HttpError(400, `${tool.name} needs a video`);
  if (input.start != null && input.end != null && input.end <= input.start) throw new HttpError(400, "The end has to be after the start");
  const active = await db.aiJob.count({ where: { ownerId: u.id, capability: "tool", status: { in: ["QUEUED", "RUNNING"] } } });
  if (active >= 5) throw new HttpError(429, "5 tools are already running. Wait for one to finish.");
  const job = await db.aiJob.create({ data: { ownerId: u.id, capability: "tool", provider: "lumora", model: tool.id, input: input as unknown as Prisma.InputJsonValue, output: { stage: "In line" } } });
  try {
    await enqueueAi(job.id);
  } catch {
    await db.aiJob.update({ where: { id: job.id }, data: { status: "FAILED", error: "Render engine can't be reached" } });
    throw new HttpError(503, "Render engine can't be reached. Check REDIS_URL.");
  }
  return json({ job }, 201);
});
