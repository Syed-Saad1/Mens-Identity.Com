import { adminHandler } from "@/utils/api/admin-handler";
import { productReviewController } from "@/controllers/product-review.controller";

export const PATCH = adminHandler(async (request, context) =>
  productReviewController.moderate(request, await context.params));
