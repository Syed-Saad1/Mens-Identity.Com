import "server-only";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError } from "./api-error";
import { ApiResponse } from "./api-response";
import { HTTP_STATUS } from "@/constants/http-status";
export function handleError(error) {
  if (error instanceof ApiError) {
    return ApiResponse.error({
      message: error.message,
      status: error.status,
      code: error.code,
      errors: error.errors,
    });
  }
  if (error instanceof ZodError) {
    return ApiResponse.error({
      message: "Validation failed",
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
      code: "VALIDATION_ERROR",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002":
        return ApiResponse.error({
          message: "A record with this value already exists",
          status: HTTP_STATUS.CONFLICT,
          code: "DUPLICATE_RECORD",
        });
      case "P2025":
        return ApiResponse.error({
          message: "Requested record not found",
          status: HTTP_STATUS.NOT_FOUND,
          code: "RECORD_NOT_FOUND",
        });
    }
  }
  console.error("Unhandled API error:", {
    // name: error?.name,
    // code: error?.code,
    name: error?.name,
    message: error?.message,
    code: error?.code,
    stack: error?.stack,
  });

  return ApiResponse.error({
    message: "Something went wrong",
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code: "INTERNAL_SERVER_ERROR",
  });
}
