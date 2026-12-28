/** "Is the worker running?" The worker writes a heartbeat row; the web app reads its age. */
import { db } from "../db";

const KEY = "worker:heartbeat";
export const HEARTBEAT_MS = 30_000;

export async function markWorkerAlive() {
  const note = new Date().toISOString();
  await db.featureFlag.upsert({ where: { key: KEY }, create: { key: KEY, note }, update: { enabled: true, note } });
}
export async function markWorkerStopped() {
  await db.featureFlag.updateMany({ where: { key: KEY }, data: { enabled: false } });
}
export async function engineStatus() {
  const h = await db.featureFlag.findUnique({ where: { key: KEY } });
  const lastSeen = h?.note ?? null;
  const online = !!h?.enabled && !!lastSeen && Date.now() - Date.parse(lastSeen) < HEARTBEAT_MS * 3;
  return { online, lastSeen };
}
