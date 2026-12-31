"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { SkeletonRows } from "@/components/ui/skeleton";

export function OrderPageMessage({ children, onRetry }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-sm text-slate-500">{children}</p>

      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default function CustomerOrderGuard({
  children,
  redirectPath = "/orders",
}) {
  const router = useRouter();

  const { data: user, isPending, isError, refetch } = useCurrentUser();

  useEffect(() => {
    if (!isPending && !isError && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(redirectPath)}`);
    }
  }, [user, isPending, isError, redirectPath, router]);

  if (isPending) {
    return <SkeletonRows count={4} />;
  }

  if (isError) {
    return (
      <OrderPageMessage onRetry={refetch}>
        Unable to verify your session.
      </OrderPageMessage>
    );
  }

  if (!user) {
    return <OrderPageMessage>Redirecting...</OrderPageMessage>;
  }

  if (user.role !== "CUSTOMER") {
    return <OrderPageMessage>Customer access required.</OrderPageMessage>;
  }

  return children(user);
}
