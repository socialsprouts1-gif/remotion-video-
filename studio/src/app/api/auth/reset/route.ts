import { z } from "zod";
import { db } from "@/server/db";
import { requireSecret } from "@/server/env";
import { HttpError, json, route } from "@/server/http";
import { hashPassword } from "@/server/auth/password";
import { checkResetToken, resetTokenUser } from "@/server/auth/reset-token";
import { createSession } from "@/server/auth/session";
import { rateLimit } from "@/server/rate-limit";

const Body = z.object({ token: z.string().min(1).max(300), password: z.string().min(8).max(200) });

export const POST = route(async (req: Request) => {
  const { token, password } = Body.parse(await req.json());
  await rateLimit(`reset:${req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`, 20, 3600);
  const expired = () => new HttpError(400, "This link has expired or was already used. Ask for a new one.", "reset_expired");
  const user = await db.user.findUnique({ where: { id: resetTokenUser(token) }, select: { id: true, passwordHash: true, disabled: true } });
  if (!user || user.disabled || !checkResetToken(requireSecret(), token, user)) throw expired();
  const passwordHash = await hashPassword(password);
  // Matching on the old hash keeps the link single-use even if it is submitted twice at once.
  const [{ count }] = await db.$transaction([
    db.user.updateMany({ where: { id: user.id, passwordHash: user.passwordHash }, data: { passwordHash } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  if (!count) throw expired();
  await createSession(user.id);
  return json({ ok: true });
});
