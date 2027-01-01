import { after } from "next/server";
import { z } from "zod";
import { db } from "@/server/db";
import { env, requireSecret } from "@/server/env";
import { json, route } from "@/server/http";
import { checkMail, sendMail } from "@/server/mail";
import { createResetToken, RESET_MINUTES } from "@/server/auth/reset-token";
import { rateLimit } from "@/server/rate-limit";

const Body = z.object({ email: z.string().trim().email().max(200) });

export const POST = route(async (req: Request) => {
  const email = Body.parse(await req.json()).email.toLowerCase();
  await rateLimit(`forgot-ip:${req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`, 10, 3600);
  await rateLimit(`forgot:${email}`, 3, 900);
  await checkMail();
  const user = await db.user.findUnique({ where: { email }, select: { id: true, passwordHash: true, disabled: true } });
  if (user && !user.disabled) {
    // The token sits after "#", which browsers never send to servers, so it stays out of access logs.
    const link = `${env.appUrl.replace(/\/+$/, "")}/reset#${createResetToken(requireSecret(), user)}`;
    // Sent after the response: the answer and its timing don't reveal whether the account exists.
    after(() =>
      sendMail({
        to: email,
        subject: "Reset your Lumora password",
        text: `Choose a new password:\n${link}\n\nThe link works once, for ${RESET_MINUTES} minutes. If you didn't ask for this, ignore this email.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:0 auto;padding:24px;color:#14161d"><h2 style="margin:0 0 12px">Reset your password</h2><p style="margin:0 0 20px">Click the button to choose a new one.</p><p style="margin:0 0 20px"><a href="${link}" style="display:inline-block;background:#6d5cf0;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold">Choose new password</a></p><p style="margin:0;color:#666;font-size:13px">The link works once, for ${RESET_MINUTES} minutes. If you didn't ask for this, ignore this email.</p></div>`,
      }).catch((e) => console.error("[mail] reset email failed:", (e as Error).message)),
    );
  }
  return json({ ok: true });
});
