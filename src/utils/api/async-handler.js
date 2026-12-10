import "server-only";
import { handleError } from "./error-handler";
import { enforceCsrfProtection } from "../security/csrf";

export function asyncHandler(handler) {
  return async (...args) => {
    try {
      enforceCsrfProtection(args[0]);
      return await handler(...args);
    } catch (error) {
      return handleError(error);
    }
  };
}
