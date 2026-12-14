import { authHandler } from "@/utils/api/auth-handler";
import { addressController } from "@/controllers/address.controller";

export const PATCH = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return addressController.setDefaultAddress(session.user.id, id);
});
