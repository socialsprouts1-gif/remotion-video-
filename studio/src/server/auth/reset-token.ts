import crypto from "node:crypto";

/**
 * Password reset tokens. Nothing is stored: the signature covers the current password hash,
 * so a link stops working as soon as the password changes (one use) or after it expires.
 */
export const RESET_MINUTES = 30;

const sign = (secret: string, userId: string, exp: number, passwordHash: string | null) =>
  crypto.createHmac("sha256", secret).update(JSON.stringify(["password-reset", userId, exp, passwordHash])).digest("base64url");

export function createResetToken(secret: string, user: { id: string; passwordHash: string | null }, now = Date.now()) {
  const exp = now + RESET_MINUTES * 60_000;
  return `${user.id}.${exp}.${sign(secret, user.id, exp, user.passwordHash)}`;
}

/** The user id a token claims to be for. Not trusted until checkResetToken passes. */
export const resetTokenUser = (token: string) => token.split(".")[0];

export function checkResetToken(secret: string, token: string, user: { id: string; passwordHash: string | null }, now = Date.now()) {
  const [id, expText, sig, ...rest] = token.split(".");
  const exp = Number(expText);
  if (rest.length || !sig || id !== user.id || !Number.isSafeInteger(exp) || exp < now) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(secret, user.id, exp, user.passwordHash));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
