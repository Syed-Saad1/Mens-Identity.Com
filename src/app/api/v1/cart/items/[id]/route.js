import { cartController } from "@/controllers/cart.controller";
import { authHandler } from "@/utils/api/auth-handler";

export const PATCH = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return cartController.updateItem(request, session.user.id, id);
});

export const DELETE = authHandler(async (request, context, session) => {
  const { id } = await context.params;

  return cartController.removeItem(session.user.id, id);
});
