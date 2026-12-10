import "server-only";

import { asyncHandler } from "@/utils/api/async-handler";
import { requireAuth } from "@/utils/auth/require-auth";
import { ApiError } from "@/utils/api/api-error";

export function adminHandler(handler) {
  return asyncHandler(async (request, context) => {
    const session = await requireAuth(request);

    if (session.user.role !== "ADMIN") {
      throw new ApiError({
        message: "Access denied",
        code: "FORBIDDEN",
        status: 403,
      });
    }

    return handler(request, context);
  });
}
