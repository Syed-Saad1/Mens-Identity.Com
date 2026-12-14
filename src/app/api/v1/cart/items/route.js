import { cartController } from "@/controllers/cart.controller";
import { authHandler } from "@/utils/api/auth-handler";

export const POST = authHandler(async (request, context, session) => {
  return cartController.addItem(request, session.user.id);
});
