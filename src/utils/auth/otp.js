import "server-only";

import { randomInt, createHmac, timingSafeEqual } from "node:crypto";

import { authConfig } from "@/config/auth.config";

export function generateOtp() {
  return randomInt(0, 10 ** authConfig.otpLength)
    .toString()
    .padStart(authConfig.otpLength, "0");
}

export function hashOtp(code, userId, purpose) {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }

  return createHmac("sha256", secret)
    .update(`${userId}:${purpose}:${code}`)
    .digest("hex");
}

export function verifyOtp(code, userId, purpose, storedHash) {
  const calculatedHash = hashOtp(code, userId, purpose);

  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(calculatedHash, "hex");

  if (expected.length !== actual.length) {
    return false;
  }

  return timingSafeEqual(expected, actual);
}
