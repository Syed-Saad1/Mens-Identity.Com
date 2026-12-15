import { authHandler } from "@/utils/api/auth-handler";
import { checkoutController } from "@/controllers/checkout.controller";
import { ApiError } from "@/utils/api/api-error";

export const POST = authHandler(async (request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      status: 403,
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Only customers can access checkout",
    });
  }

  return checkoutController.preview(request, session.user.id);
});
