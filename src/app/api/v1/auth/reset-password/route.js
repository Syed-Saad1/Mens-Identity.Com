import { asyncHandler } from "@/utils/api/async-handler";
import { resetPasswordController } from "@/controllers/auth.controller";

export const runtime = "nodejs";

export const POST = asyncHandler(resetPasswordController);
