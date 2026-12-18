import { adminHandler } from "@/utils/api/admin-handler";

import { adminPaymentController } from "@/controllers/admin-payment.controller";

export const GET = adminHandler(async (request, context) => {
  const { id } = await context.params;

  return adminPaymentController.getPaymentById(id);
});
