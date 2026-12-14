import { authHandler } from "@/utils/api/auth-handler";
import { addressController } from "@/controllers/address.controller";

export const GET = authHandler(async (request, context, session) => {
  return addressController.getAddresses(session.user.id);
});

export const POST = authHandler(async (request, context, session) => {
  return addressController.createAddress(request, session.user.id);
});
