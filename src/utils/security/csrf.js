import "server-only";

import { securityConfig } from "@/config/security.config";
import { ApiError } from "@/utils/api/api-error";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function getRequestOrigin(request) {
  const origin = request.headers.get("origin");

  if (origin !== null) {
    return origin;
  }

  const referer = request.headers.get("referer");

  if (!referer) {
    return null;
  }

  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function enforceCsrfProtection(request) {
  const method = request.method.toUpperCase();

  if (SAFE_METHODS.has(method)) {
    return;
  }

  const requestOrigin = getRequestOrigin(request);

  if (!requestOrigin || requestOrigin !== securityConfig.appOrigin) {
    console.log("CSRF Debug:", {
      requestOrigin,
      configuredOrigin: securityConfig.appOrigin,
      envOrigin: process.env.APP_ORIGIN,
      isMatched: requestOrigin === securityConfig.appOrigin,
    });
    throw new ApiError({
      message: "Request origin is not allowed.",
      code: "CSRF_VALIDATION_FAILED",
      status: 403,
    });
  }
}
