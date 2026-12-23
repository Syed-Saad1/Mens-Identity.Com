import "server-only";

import { HTTP_STATUS } from "@/constants/http-status";

export class ApiError extends Error {
  constructor({
    message = "Something went wrong",
    status = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code = "INTERNAL_SERVER_ERROR",
    errors = null,
  } = {}) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;

    Error.captureStackTrace?.(this, ApiError);
  }
}
