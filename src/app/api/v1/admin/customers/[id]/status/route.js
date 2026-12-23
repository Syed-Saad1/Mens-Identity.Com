import { adminHandler } from "@/utils/api/admin-handler";
import { adminCustomerController } from "@/controllers/admin-customer.controller";
export const PATCH = adminHandler(async (request, context, session) => {
  const { id } = await context.params;
  return adminCustomerController.updateCustomerStatus(
    request,
    id,
    session?.user?.id,
  );
});
