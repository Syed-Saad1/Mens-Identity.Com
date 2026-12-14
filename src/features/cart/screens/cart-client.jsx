"use client";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import CartScreen from "./cart-screen";

export default function CartClient() {
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  if (isError) {
    return (
      <div className="p-lg text-center">
        <p>Unable to verify your session.</p>

        <button onClick={() => refetch()}>Try Again</button>
      </div>
    );
  }

  return <CartScreen userId={user?.id ?? null} isAuthLoading={isPending} />;
}
