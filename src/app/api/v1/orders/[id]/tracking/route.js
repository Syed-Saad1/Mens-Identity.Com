import { authHandler } from "@/utils/api/auth-handler";
import { orderController } from "@/controllers/order.controller";
import { ApiError } from "@/utils/api/api-error";

export const GET = authHandler(async (request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      status: 403,
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Only customers can track orders",
    });
  }

  const { id } = await context.params;

  return orderController.getOrderTracking(session.user.id, id);
});
