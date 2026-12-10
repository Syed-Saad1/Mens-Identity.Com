import "server-only";

import { checkDatabaseConnection } from "@/repositories/health.repository";

import { ApiError } from "@/utils/api/api-error";
import { HTTP_STATUS } from "@/constants/http-status";

export async function checkDatabaseHealth() {
  try {
    await checkDatabaseConnection();

    return {
      database: "connected",
    };
  } catch (error) {
    console.error("Database health check failed:", {
      name: error?.name,
      code: error?.code,
    });

    throw new ApiError({
      message: "Database connection failed",
      code: "DATABASE_UNAVAILABLE",
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    });
  }
}
