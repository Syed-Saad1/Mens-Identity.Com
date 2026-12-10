import { getHealthController } from "@/controllers/health.controller";
import { asyncHandler } from "@/utils/api/async-handler";
export const GET = asyncHandler(getHealthController);
