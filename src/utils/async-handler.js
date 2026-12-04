import "server-only";
import { handleError } from "./error-handler";

export function asyncHandler(handler) {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleError(error);
    }
  };
}
