"use client";

import Link from "next/link";

import { ArrowLeft, ChevronRight, RefreshCw } from "lucide-react";

import { useOrder, useOrderTracking } from "@/hooks/use-orders";

import { formatPaymentMethod, getPaymentLabel } from "@/utils/order-display";

import CustomerOrderGuard, { OrderPageMessage } from "./CustomerOrderGuard";

import OrderStatusBadge from "./OrderStatusBadge";
import OrderTrackingTimeline from "./OrderTrackingTimeline";

export default function OrderTrackingClient({ orderId }) {
  if (!/^[a-fA-F0-9]{24}$/.test(orderId ?? "")) {
    return <OrderPageMessage>Invalid order ID.</OrderPageMessage>;
  }

  return (
    <CustomerOrderGuard redirectPath={`/orders/${orderId}/tracking`}>
      {(user) => (
        <TrackingContent
          key={`${user.id}-${orderId}`}
          userId={user.id}
          orderId={orderId}
        />
      )}
    </CustomerOrderGuard>
  );
}

function TrackingContent({ userId, orderId }) {
  const trackingQuery = useOrderTracking(userId, orderId);

  const orderQuery = useOrder(userId, orderId);

  const tracking = trackingQuery.data;
  const order = orderQuery.data;

  const isFetching = trackingQuery.isFetching || orderQuery.isFetching;

  async function handleRefresh() {
    await Promise.all([trackingQuery.refetch(), orderQuery.refetch()]);
  }

  if (trackingQuery.isPending || orderQuery.isPending) {
    return <OrderPageMessage>Loading order tracking...</OrderPageMessage>;
  }

  if (trackingQuery.isError || orderQuery.isError || !tracking || !order) {
    const unavailable = [
      trackingQuery.error?.response?.status,
      orderQuery.error?.response?.status,
    ].some((status) => [403, 404].includes(status));

    return (
      <OrderPageMessage onRetry={unavailable ? undefined : handleRefresh}>
        {unavailable
          ? "Order not found or unavailable."
          : "Unable to load order tracking."}
      </OrderPageMessage>
    );
  }

  const payment = order.payments?.[0];

  return (
    <div className="min-h-screen bg-background text-[#111827]">
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
        <Link href={`/orders/${orderId}`} aria-label="Back to order details">
          <ArrowLeft size={20} />
        </Link>

        <h1 className="text-sm font-semibold truncate">
          Track #{tracking.orderNumber}
        </h1>

        <button
          type="button"
          aria-label="Refresh order tracking"
          onClick={handleRefresh}
          disabled={isFetching}
        >
          <RefreshCw size={18} className={isFetching ? "animate-spin" : ""} />
        </button>
      </header>

      <main className="max-w-7xl mx-auto w-full px-4 lg:px-8 py-4 lg:py-8 flex flex-col gap-4 lg:gap-6">
        <nav
          aria-label="Breadcrumb"
          className="hidden lg:flex items-center gap-2 text-sm text-slate-500"
        >
          <Link href="/">Home</Link>

          <ChevronRight size={16} />

          <Link href="/orders">My Orders</Link>

          <ChevronRight size={16} />

          <Link href={`/orders/${orderId}`}>#{tracking.orderNumber}</Link>
        </nav>

        <h1 className="hidden lg:block text-[32px] font-bold">
          Order Tracking
        </h1>

        <section className="bg-white border border-slate-200 rounded-xl p-4 lg:p-8 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="hidden lg:block text-xl font-semibold">
              Track Order #{tracking.orderNumber}
            </h2>

            <OrderStatusBadge status={tracking.status} />

            <OrderStatusBadge
              status={payment?.status}
              label={`Payment: ${getPaymentLabel(payment)}`}
            />

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="hidden lg:flex items-center gap-2 text-sm text-slate-500"
            >
              <RefreshCw
                size={16}
                className={isFetching ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-slate-500">
              Tracking ID:{" "}
              <span className="font-mono font-medium text-primary break-all">
                {tracking.trackingNumber || "Not assigned yet"}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              {formatPaymentMethod(payment?.method)}
            </p>
          </div>
        </section>

        <OrderTrackingTimeline tracking={tracking} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/orders/${orderId}`}
            className="text-sm font-medium hover:underline"
          >
            View Order Details
          </Link>

          <p className="text-xs text-slate-500">
            Order progress refreshes every 30 seconds while this page is active.
          </p>
        </div>
      </main>
    </div>
  );
}
