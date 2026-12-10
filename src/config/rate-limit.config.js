import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "@/lib/redis";

function createLimiter(name, requests, window) {
  return new Ratelimit({
    redis,

    limiter: Ratelimit.slidingWindow(requests, window),

    prefix: `product:ratelimit:${name}`,

    analytics: false,

    timeout: 0,
  });
}

export const rateLimiters = {
  register: createLimiter("register", 5, "15 m"),

  login: createLimiter("login", 5, "15 m"),

  verifyEmail: createLimiter("verify-email", 10, "15 m"),

  resendOtp: createLimiter("resend-otp", 5, "1 h"),

  forgotPassword: createLimiter("forgot-password", 5, "1 h"),

  resetPassword: createLimiter("reset-password", 10, "15 m"),

  loginAccount: createLimiter("login-account", 10, "15 m"),
  verificationAccount: createLimiter("verification-account", 10, "15 m"),

  resendAccount: createLimiter("resend-account", 5, "1 h"),

  recoveryAccount: createLimiter("recovery-account", 5, "1 h"),

  resetAccount: createLimiter("reset-account", 10, "15 m"),
};
