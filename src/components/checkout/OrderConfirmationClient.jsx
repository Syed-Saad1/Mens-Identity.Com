"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { clearMatchingCheckoutAttempt } from "@/utils/checkout-attempt";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useOrder } from "@/hooks/use-orders";
import { orderApi } from "@/api/order.api";

import OrderConfirmationCard from "./OrderConfirmationCard";
import { CheckoutSkeleton } from "@/components/ui/skeleton";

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
    return <CheckoutSkeleton step={3} variant="confirmation" label="Verifying your session" />;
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

function ConfirmationContent({ user, orderId }) {
  const [pollingExpired, setPollingExpired] = useState(false);
  const [isSyncingPayment, setIsSyncingPayment] = useState(false);
  const syncStartedRef = useRef(false);

  const {
    data: order,
    isPending,
    isError,
    isFetching,
    error,
    refetch,
  } = useOrder(user.id, orderId, {
    refetchInterval: (query) => {
      const currentOrder = query.state.data;
      const payment = currentOrder?.payments?.[0];

      if (
        pollingExpired ||
        query.state.status === "error" ||
        currentOrder?.status === "CANCELLED"
      ) {
        return false;
      }

      return payment?.method === "STRIPE" && payment?.status === "PENDING"
        ? 3000
        : false;
    },
  });

  const payment = order?.payments?.[0];

  const isVerifying =
    order?.status !== "CANCELLED" &&
    payment?.method === "STRIPE" &&
    payment?.status === "PENDING";

  const synchronizePayment = useCallback(async () => {
    setIsSyncingPayment(true);

    try {
      await orderApi.synchronizePayment(orderId);
    } catch (error) {
      // Stripe may still be processing. The regular order refresh remains active.
    } finally {
      await refetch();
      setIsSyncingPayment(false);
    }
  }, [orderId, refetch]);

  useEffect(() => {
    if (!isVerifying || syncStartedRef.current) return;

    syncStartedRef.current = true;
    synchronizePayment();
  }, [isVerifying, synchronizePayment]);

  useEffect(() => {
    if (!isVerifying || pollingExpired) return;

    const timeout = setTimeout(() => {
      setPollingExpired(true);
    }, 120000);

    return () => clearTimeout(timeout);
  }, [isVerifying, pollingExpired]);

  useEffect(() => {
    if (!order || isError || isFetching) return;

    const shouldClear =
      order.status === "CANCELLED" ||
      payment?.method === "COD" ||
      ["PAID", "CANCELLED", "REFUNDED"].includes(payment?.status);

    if (shouldClear) {
      try {
        clearMatchingCheckoutAttempt(user.id, order.id);
      } catch (error) {}
    }
  }, [user.id, order, payment?.method, payment?.status, isError, isFetching]);

  if (isPending) {
    return (
      <CheckoutSkeleton step={3} variant="confirmation" label="Loading order confirmation" />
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
    <div className="min-h-[60vh] bg-white text-on-background">
      <main className="w-full">
        <OrderConfirmationCard
          order={order}
          user={user}
          isFetching={isFetching}
          isSyncingPayment={isSyncingPayment}
          pollingExpired={pollingExpired}
          onRefresh={() => {
            setPollingExpired(false);
            synchronizePayment();
          }}
        />
      </main>
    </div>
  );
}
