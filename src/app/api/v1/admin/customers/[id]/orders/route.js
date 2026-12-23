import { adminHandler } from "@/utils/api/admin-handler";
import { adminCustomerController } from "@/controllers/admin-customer.controller";
export const GET = adminHandler(async (request, context) => {
  const { id } = await context.params;
  return adminCustomerController.getCustomerOrders(request, id);
});
