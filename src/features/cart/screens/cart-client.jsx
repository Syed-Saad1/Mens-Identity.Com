"use client";

import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import CartScreen from "./cart-screen";

export default function CartClient() {
  const router = useRouter();

  const { data: user, isPending, isError, refetch } = useCurrentUser();

  const userId = user?.id ?? null;

  function handleCheckout() {
    if (isPending || isError) return;

    if (!userId) {
      router.push("/register?redirect=/checkout/delivery");
      return;
    }

    router.push("/checkout/delivery");
  }

  if (isError) {
    return (
      <div className="p-lg text-center">
        <p>Unable to verify your session.</p>

        <button onClick={() => refetch()}>Try Again</button>
      </div>
    );
  }

  return (
    <CartScreen
      userId={userId}
      isAuthLoading={isPending}
      onCheckout={handleCheckout}
    />
  );
}
