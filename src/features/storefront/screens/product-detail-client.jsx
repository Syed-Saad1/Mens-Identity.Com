"use client";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import ProductDetailScreen from "./product-detail-screen";

export default function ProductDetailClient({ slug }) {
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  const userId = user?.id ?? null;

  if (isError) {
    return (
      <div className="p-lg text-center">
        <p>Unable to verify your session.</p>

        <button onClick={() => refetch()}>Try Again</button>
      </div>
    );
  }

  return (
    <ProductDetailScreen
      slug={slug}
      userId={userId}
      userRole={user?.role ?? null}
      isAuthLoading={isPending}
    />
  );
}
