import { paymentController } from "@/controllers/payment.controller";
import { ApiError } from "@/utils/api/api-error";
import { authHandler } from "@/utils/api/auth-handler";

export const runtime = "nodejs";

export const POST = authHandler(async (_request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      status: 403,
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Only customers can synchronize order payments",
    });
  }

  const { id } = await context.params;

  return paymentController.synchronizeOrderPayment(session.user.id, id);
});
