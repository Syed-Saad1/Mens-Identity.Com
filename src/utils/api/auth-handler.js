import "server-only";

import { requireAuth } from "@/utils/auth/require-auth";
import { handleError } from "@/utils/api/error-handler";

export function authHandler(handler) {
  return async function (request, context) {
    try {
      const session = await requireAuth(request);

      return await handler(request, context, session);
    } catch (error) {
      console.error("CHECKOUT_TEST_ERROR:", error);

      console.error("ERROR_CODE:", error.code);
      console.error("ERROR_MESSAGE:", error.message);
      console.error("ERROR_META:", error.meta);
      console.error("ERROR_STACK:", error.stack);

      return handleError(error);
    }
  };
}
