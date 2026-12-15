"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Package } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useOrder } from "@/hooks/use-orders";

import OrderConfirmationCard from "./OrderConfirmationCard";

export default function OrderConfirmationClient({ orderId }) {
  const router = useRouter();

  const { data: user, isPending, isError, refetch } = useCurrentUser();

  useEffect(() => {
    if (!isPending && !isError && !user) {
      const redirect = `/checkout/success?orderId=${encodeURIComponent(
        typeof orderId === "string" ? orderId : "",
      )}`;

      router.replace(`/login?redirect=${encodeURIComponent(redirect)}`);
    }
  }, [user, isPending, isError, orderId, router]);

  if (isPending) {
    return <ConfirmationMessage>Verifying your session...</ConfirmationMessage>;
  }

  if (isError) {
    return (
      <ConfirmationMessage onRetry={refetch}>
        Unable to verify your session.
      </ConfirmationMessage>
    );
  }

  if (!user) {
    return <ConfirmationMessage>Redirecting...</ConfirmationMessage>;
  }

  if (user.role !== "CUSTOMER") {
    return <ConfirmationMessage>Customer access required.</ConfirmationMessage>;
  }

  if (typeof orderId !== "string" || !/^[a-fA-F0-9]{24}$/.test(orderId)) {
    return (
      <ConfirmationMessage href="/orders">
        Invalid order ID.
      </ConfirmationMessage>
    );
  }

  return (
    <ConfirmationContent
      key={`${user.id}-${orderId}`}
      user={user}
      orderId={orderId}
    />
  );
}

function ConfirmationMessage({ children, href, onRetry }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-4 text-center">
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

      {href && (
        <Link
          href={href}
          className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
        >
          My Orders
        </Link>
      )}
    </div>
  );
}

function ConfirmationHeader() {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-2 lg:py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="hidden lg:flex w-9 h-9 rounded-lg bg-primary text-white items-center justify-center">
            <Package size={20} />
          </div>

          <span className="text-lg lg:text-xl font-semibold">Product</span>
        </Link>

        <Link href="/orders" className="text-xs font-semibold hover:underline">
          My Orders
        </Link>
      </div>
    </header>
  );
}

function ConfirmationContent({ user, orderId }) {
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useOrder(user.id, orderId);

  if (isPending) {
    return (
      <ConfirmationMessage>Loading order confirmation...</ConfirmationMessage>
    );
  }

  if (isError || !order) {
    const status = error?.response?.status;

    const notAccessible = status === 403 || status === 404;

    return (
      <ConfirmationMessage
        href="/orders"
        onRetry={notAccessible ? undefined : refetch}
      >
        {notAccessible
          ? "Order not found or unavailable."
          : "Unable to load your order."}
      </ConfirmationMessage>
    );
  }

  return (
    <div className="min-h-screen bg-background text-[#111827]">
      <ConfirmationHeader />

      <main className="max-w-200 w-full mx-auto px-4 lg:px-8 py-6 lg:py-12 pb-12">
        <OrderConfirmationCard order={order} user={user} />
      </main>
    </div>
  );
}
