import "server-only";

import { createHmac } from "node:crypto";

import { rateLimiters } from "@/config/rate-limit.config";
import { getClientIp } from "./get-client-ip";

import { ApiError } from "@/utils/api/api-error";
import { ApiResponse } from "@/utils/api/api-response";

async function checkLimit(limiter, identifier) {
  let result;

  try {
    result = await limiter.limit(identifier);
  } catch (error) {
    console.error("[REDIS_ERROR]", error.name);
    console.error("[REDIS_MESSAGE]", error.message);
    console.error("[REDIS_CAUSE]", error.cause?.code);

    throw new ApiError({
      message: "Service temporarily unavailable. Please try again.",
      code: "RATE_LIMIT_UNAVAILABLE",
      status: 503,
    });
  }

  if (!result.success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((result.reset - Date.now()) / 1000),
    );

    const response = ApiResponse.error({
      message: "Too many requests. Please try again later.",
      code: "RATE_LIMIT_EXCEEDED",
      status: 429,
    });

    response.headers.set("Retry-After", String(retryAfter));

    response.headers.set("Cache-Control", "no-store");

    return response;
  }

  return null;
}

export async function enforceRateLimit(request, action) {
  const limiter = rateLimiters[action];

  if (!limiter) {
    throw new Error("Invalid rate limit action");
  }

  const ip = getClientIp(request);

  if (!ip) {
    throw new ApiError({
      message: "Service temporarily unavailable.",
      code: "RATE_LIMIT_UNAVAILABLE",
      status: 503,
    });
  }

  return checkLimit(limiter, `ip:${ip}`);
}

export async function enforceLoginAccountLimit(email) {
  const normalizedEmail = email.trim().toLowerCase();

  const identifier = createHmac("sha256", process.env.AUTH_SECRET)
    .update(normalizedEmail)
    .digest("hex");

  return checkLimit(rateLimiters.loginAccount, `account:${identifier}`);
}
export async function enforceAccountRateLimit(email, action) {
  const limiter = rateLimiters[action];

  if (!limiter) {
    throw new Error("Invalid account rate limit action");
  }

  const identifier = createHmac("sha256", process.env.AUTH_SECRET)
    .update(email.trim().toLowerCase())
    .digest("hex");

  return checkLimit(limiter, `account:${identifier}`);
}
