import { adminHandler } from "@/utils/api/admin-handler";
import { productReviewController } from "@/controllers/product-review.controller";

export const GET = adminHandler(async (request) => productReviewController.pending(request));
