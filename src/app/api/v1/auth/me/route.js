import { asyncHandler } from "@/utils/api/async-handler";
import { meController } from "@/controllers/auth.controller";

export const runtime = "nodejs";

export const GET = asyncHandler(meController);
