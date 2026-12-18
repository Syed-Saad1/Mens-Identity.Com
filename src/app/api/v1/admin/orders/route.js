import { adminHandler } from "@/utils/api/admin-handler";
import { adminOrderController } from "@/controllers/admin-order.controller";
export const GET = adminHandler(async (request) => {
  return adminOrderController.getOrders(request);
});
