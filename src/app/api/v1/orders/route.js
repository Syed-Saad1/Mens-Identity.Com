import { authHandler } from "@/utils/api/auth-handler";
import { orderController } from "@/controllers/order.controller";
import { ApiError } from "@/utils/api/api-error";

export const POST = authHandler(async (request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      status: 403,
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Only customers can place orders",
    });
  }

  return orderController.placeOrder(request, session.user.id);
});
export const GET = authHandler(async (request, context, session) => {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({
      status: 403,
      code: "CUSTOMER_ACCESS_REQUIRED",
      message: "Only customers can access order history",
    });
  }

  return orderController.getOrders(request, session.user.id);
});
