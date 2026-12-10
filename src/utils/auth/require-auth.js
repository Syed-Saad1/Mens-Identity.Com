import "server-only";

import { getSessionCookie } from "@/utils/auth/cookie";
import { validateSession } from "@/services/session.service";

export async function requireAuth(request) {
  const token = getSessionCookie(request);

  return validateSession(token);
}
