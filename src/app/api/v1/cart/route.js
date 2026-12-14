import { cartController } from "@/controllers/cart.controller";
import { authHandler } from "@/utils/api/auth-handler";

export const GET = authHandler(async (request, context, session) => {
  return cartController.getCart(session.user.id);
});

export const DELETE = authHandler(async (request, context, session) => {
  return cartController.clearCart(session.user.id);
});
