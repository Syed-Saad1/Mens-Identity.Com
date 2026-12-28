import { newsletterController } from "@/controllers/newsletter.controller";
import { asyncHandler } from "@/utils/api/async-handler";

export const runtime = "nodejs";

export const POST = asyncHandler(newsletterController.subscribe);
