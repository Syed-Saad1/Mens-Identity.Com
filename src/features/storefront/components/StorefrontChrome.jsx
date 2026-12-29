"use client";

import StorefrontHeader from "./StorefrontHeader";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useShoppingCart } from "@/features/cart/hooks/use-shopping-cart";

export default function StorefrontChrome() {
  const { data: user, isPending } = useCurrentUser();
  const cart = useShoppingCart(user?.id ?? null, isPending);

  return (
    <StorefrontHeader
      cartCount={cart.totalQuantity}
      accountHref={user?.id ? "/orders" : "/login?redirect=/orders"}
    />
  );
}
