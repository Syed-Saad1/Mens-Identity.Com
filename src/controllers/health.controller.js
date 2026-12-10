import "server-only";

import { checkDatabaseHealth } from "@/services/health.service";

import { HTTP_STATUS } from "@/constants/http-status";
import { ApiResponse } from "@/utils/api/api-response";

export async function getHealthController() {
  const data = await checkDatabaseHealth();

  return ApiResponse.success({
    message: "Database connected successfully",
    data,
    status: HTTP_STATUS.OK,
  });
}
