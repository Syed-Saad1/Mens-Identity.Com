import "server-only";
import { authConfig } from "@/config/auth.config";
import { generateSessionToken, hashSessionToken } from "@/utils/auth/token";
import {
  findSessionByTokenHash,
  revokeSession,
} from "@/repositories/session.repository";
import { ApiError } from "@/utils/api/api-error";
import { createSession } from "@/repositories/session.repository";
export async function issueSession(userId, metadata = {}, db) {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);

  const expiresAt = new Date(Date.now() + authConfig.sessionExpiresIn * 1000);

  await createSession(
    {
      userId,
      tokenHash,
      expiresAt,
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress,
    },
    db,
  );

  return {
    token,
    expiresAt,
  };
}
function unauthorized() {
  return new ApiError({
    message: "Authentication required",
    code: "UNAUTHORIZED",
    status: 401,
  });
}
export async function validateSession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    throw unauthorized();
  }

  const tokenHash = hashSessionToken(token);

  const session = await findSessionByTokenHash(tokenHash);

  if (!session || session.revokedAt) {
    throw unauthorized();
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    throw unauthorized();
  }

  if (
    !session.user ||
    session.user.status !== "ACTIVE" ||
    !session.user.emailVerifiedAt
  ) {
    throw unauthorized();
  }

  return {
    sessionId: session.id,
    user: session.user,
  };
}
export async function destroySession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return;
  }

  const tokenHash = hashSessionToken(token);

  await revokeSession(tokenHash);
}
