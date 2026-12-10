import { asyncHandler } from "@/utils/api/async-handler";
import { forgotPasswordController } from "@/controllers/auth.controller";

export const runtime = "nodejs";

export const POST = asyncHandler(forgotPasswordController);
