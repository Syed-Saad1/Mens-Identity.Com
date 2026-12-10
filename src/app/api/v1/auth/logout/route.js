import { asyncHandler } from "@/utils/api/async-handler";
import { logoutController } from "@/controllers/auth.controller";

export const runtime = "nodejs";

export const POST = asyncHandler(logoutController);
