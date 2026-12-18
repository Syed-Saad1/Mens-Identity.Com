import { adminHandler } from "@/utils/api/admin-handler";
import { adminOrderController } from "@/controllers/admin-order.controller";

export const POST = adminHandler(async (request, context, session) => {
  const { id } = await context.params;

  return adminOrderController.cancelOrder(request, id, session?.user?.id);
});
