import "server-only";

import { isIP } from "node:net";

export function getClientIp(request) {
  const trustedHeader =
    process.env.TRUSTED_CLIENT_IP_HEADER ||
    (process.env.VERCEL ? "x-forwarded-for" : null);

  if (trustedHeader) {
    const value = request.headers.get(trustedHeader)?.trim();

    if (value && isIP(value)) {
      return value;
    }
  }

  if (process.env.NODE_ENV === "development") {
    return "127.0.0.1";
  }

  return null;
}
