import { adminHandler } from "@/utils/api/admin-handler";
import { adminOrderController } from "@/controllers/admin-order.controller";
export const GET = adminHandler(async (request, context) => {
  const { id } = await context.params;

  return adminOrderController.getOrderById(id);
});
