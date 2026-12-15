import "server-only";

import { requireAuth } from "@/utils/auth/require-auth";
import { handleError } from "@/utils/api/error-handler";

export function authHandler(handler) {
  return async function (request, context) {
    try {
      const session = await requireAuth(request);

      return await handler(request, context, session);
    } catch (error) {
      console.error("Checkout Preview Error:", error);
      return handleError(error);
    }
  };
}

import "server-only";

// import { requireAuth } from "@/utils/auth/require-auth";
// import { handleError } from "@/utils/api/error-handler";

// export function authHandler(handler) {
//   return async function (request, context) {
//     try {
//       const session = await requireAuth(request);

//       return await handler(request, context, session);
//     } catch (error) {
//       return handleError(error);
//     }
//   };
// }
