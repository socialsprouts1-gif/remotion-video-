import nodemailer from "nodemailer";
import { env } from "./env";
import { HttpError } from "./http";

export const mailConfigured = () => !!(env.smtpUser && env.smtpPass);

const local = () => ["localhost", "127.0.0.1"].includes(env.smtpHost);

function transport() {
  if (!mailConfigured()) throw new HttpError(503, "Password emails aren't set up on this site yet.", "mail_not_configured");
  const secure = env.smtpPort === 465;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure,
    requireTLS: !secure && !local(),
    auth: { user: env.smtpUser, pass: env.smtpPass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

/** Signs in to the mail server without sending, so a wrong key shows up as an error and not as a missing email. */
export async function checkMail() {
  const t = transport();
  try {
    await t.verify();
  } catch (e) {
    console.error("[mail] sign-in failed:", (e as Error).message);
    throw new HttpError(503, "The email service didn't accept the sign-in. Check SMTP_USER and SMTP_PASS.", "mail_failed");
  } finally {
    t.close();
  }
}

export async function sendMail(m: { to: string; subject: string; text: string; html: string }) {
  await transport().sendMail({ from: { name: "Lumora", address: env.mailFrom }, ...m });
}
