import { authHandler } from "@/utils/api/auth-handler";
import { addressController } from "@/controllers/address.controller";

export const GET = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return addressController.getAddress(session.user.id, id);
});

export const PATCH = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return addressController.updateAddress(request, session.user.id, id);
});

export const DELETE = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return addressController.deleteAddress(session.user.id, id);
});
