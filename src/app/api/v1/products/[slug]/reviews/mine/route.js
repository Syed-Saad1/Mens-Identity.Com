import { asyncHandler } from "@/utils/api/async-handler";
import { authHandler } from "@/utils/api/auth-handler";
import { productReviewController } from "@/controllers/product-review.controller";

export const GET = asyncHandler(authHandler(async (request, context, session) =>
  productReviewController.mine(await context.params, session)));
