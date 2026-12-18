import { paymentController } from "@/controllers/payment.controller";

import { ApiError } from "@/utils/api/api-error";
import { authHandler } from "@/utils/api/auth-handler";

export const runtime = "nodejs";

export const POST = authHandler(async (request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Customer access required",
      statusCode: 403,
    });
  }

  return paymentController.createCheckoutSession(request, session.user.id);
});
