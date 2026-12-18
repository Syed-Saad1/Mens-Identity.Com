import { adminHandler } from "@/utils/api/admin-handler";
import { adminOrderController } from "@/controllers/admin-order.controller";

export const PATCH = adminHandler(async (request, context, session) => {
  const { id } = await context.params;

  return adminOrderController.updateOrderTracking(
    request,
    id,
    session?.user?.id,
  );
});
