import "server-only";
import { requireAuth } from "@/utils/auth/require-auth";
import { ApiError } from "@/utils/api/api-error";
import { HTTP_STATUS } from "@/constants/http-status";

export async function requireRole(request, ...allowedRoles) {
  const auth = await requireAuth(request);

  if (!allowedRoles.includes(auth.user.role)) {
    throw new ApiError({
      message: "You do not have permission",
      code: "FORBIDDEN",
      status: HTTP_STATUS.FORBIDDEN,
    });
  }

  return auth;
}
