"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StorefrontHeader from "./StorefrontHeader";
import MiniCartDrawer from "@/features/cart/components/mini-cart-drawer";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useShoppingCart } from "@/features/cart/hooks/use-shopping-cart";

export default function StorefrontChrome() {
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const { data: user, isPending } = useCurrentUser();
  const cart = useShoppingCart(user?.id ?? null, isPending);

  function handleCheckout() {
    if (isPending) return;
    router.push(
      user?.id ? "/checkout/delivery" : "/register?redirect=/checkout/delivery",
    );
  }

  return (
    <>
      <StorefrontHeader
        cartCount={cart.totalQuantity}
        onCartClick={() => setCartOpen(true)}
        accountHref={user?.id ? "/orders" : "/login?redirect=/orders"}
      />
      <MiniCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        userId={user?.id ?? null}
        isAuthLoading={isPending}
        onCheckout={handleCheckout}
      />
    </>
  );
}
