"use client";

import { usePathname } from "next/navigation";
import {
  CheckoutSkeleton,
  Skeleton,
  SkeletonStatus,
} from "@/components/ui/skeleton";

export default function StoreLoading() {
  const pathname = usePathname();
  if (
    pathname === "/checkout" ||
    pathname?.startsWith("/checkout/payment") ||
    pathname?.startsWith("/checkout/review")
  ) {
    const step = pathname.includes("payment")
      ? 2
      : pathname.includes("review") || pathname.includes("success")
        ? 3
        : 1;
    return <CheckoutSkeleton step={step} />;
  }

  return (
    <SkeletonStatus
      label="Loading page"
      className="content-frame space-y-8 px-4 py-8 sm:py-12"
    >
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="space-y-3">
            <Skeleton className="aspect-31/39 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}
