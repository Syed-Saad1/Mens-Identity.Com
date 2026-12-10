import { asyncHandler } from "@/utils/api/async-handler";
import { verifyEmailController } from "@/controllers/auth.controller";

export const runtime = "nodejs";

export const POST = asyncHandler(verifyEmailController);
