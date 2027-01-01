import test from "node:test";
import assert from "node:assert/strict";
import { checkResetToken, createResetToken, RESET_MINUTES } from "../src/server/auth/reset-token";

const secret = "s".repeat(32);
const user = { id: "u1", passwordHash: "old-hash" };

test("reset link works until it expires", () => {
  const t = createResetToken(secret, user, 1000);
  assert.equal(checkResetToken(secret, t, user, 1000), true);
  assert.equal(checkResetToken(secret, t, user, 1001 + RESET_MINUTES * 60_000), false);
});

test("reset link dies when the password changes, and can't be altered or moved", () => {
  const t = createResetToken(secret, user, 1000);
  const [id, exp, sig] = t.split(".");
  assert.equal(checkResetToken(secret, t, { ...user, passwordHash: "new-hash" }, 1000), false);
  assert.equal(checkResetToken(secret, t, { ...user, id: "u2" }, 1000), false);
  assert.equal(checkResetToken("x".repeat(32), t, user, 1000), false);
  for (const bad of [`${id}.${Number(exp) + 1}.${sig}`, `${id}.${exp}.`, `${id}.${exp}`, `${t}.x`, "", "..", `u2.${exp}.${sig}`]) assert.equal(checkResetToken(secret, bad, user, 1000), false);
});

test("accounts without a password (Google sign-in) can set one", () => {
  const u = { id: "g1", passwordHash: null };
  assert.equal(checkResetToken(secret, createResetToken(secret, u), u), true);
});
