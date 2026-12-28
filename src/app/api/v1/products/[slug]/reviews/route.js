import { asyncHandler } from "@/utils/api/async-handler";
import { authHandler } from "@/utils/api/auth-handler";
import { productReviewController } from "@/controllers/product-review.controller";

export const runtime = "nodejs";
export const GET = asyncHandler(async (request, context) =>
  productReviewController.list(request, await context.params));
export const POST = asyncHandler(authHandler(async (request, context, session) =>
  productReviewController.write(request, await context.params, session, "POST")));
export const PATCH = asyncHandler(authHandler(async (request, context, session) =>
  productReviewController.write(request, await context.params, session, "PATCH")));
export const DELETE = asyncHandler(authHandler(async (request, context, session) =>
  productReviewController.write(request, await context.params, session, "DELETE")));
