"use client";

import Link from "next/link";
import { LoaderCircle, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminOrder } from "@/hooks/use-admin-orders";
import { useIsMutating } from "@tanstack/react-query";

import OrderTrackingForm from "./OrderTrackingForm";
import OrderCancellation from "./OrderCancellation";
import PageHeading from "@/components/layout/PageHeading";
import OrderCodCollection from "./OrderCodCollection";
import OrderStatusHistory from "./OrderStatusHistory";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderPaymentBadge from "./OrderPaymentBadge";
import OrderFulfillment from "./OrderFulfillment";
import OrderItems from "./OrderItems";
import OrderCustomer from "./OrderCustomer";
import OrderPaymentRecord from "./OrderPaymentRecord";

const backButtonClassName = `
  px-md py-sm min-h-[40px] inline-flex items-center
  rounded border border-outline-variant bg-surface
  text-on-surface font-label text-label-md
  hover:bg-background
`;

function LoadingState() {
  return (
    <div
      role="status"
      className="flex items-center justify-center
        gap-sm py-2xl text-on-surface-variant"
    >
      <LoaderCircle size={20} className="animate-spin" />
      Loading order...
    </div>
  );
}

function OrderDetailContent({ adminId, orderId }) {
  const {
    data: order,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAdminOrder(adminId, orderId);
  const activeMutations = useIsMutating({
    mutationKey: ["admin-order-mutation", adminId],
  });

  const isActionPending = activeMutations > 0;
  if (isPending) {
    return <LoadingState />;
  }

  if (isError || !order) {
    return (
      <div className="p-xl flex flex-col items-start gap-md">
        <p role="alert" className="text-error text-body-md">
          Unable to load order details.
        </p>

        <div className="flex flex-wrap gap-sm">
          <button
            type="button"
            disabled={isFetching}
            onClick={() => refetch()}
            className="inline-flex items-center gap-sm
              px-md py-sm bg-primary text-on-primary
              rounded font-label text-label-md
              disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link href="/admin/orders" className={backButtonClassName}>
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const payment = order.payments?.length === 1 ? order.payments[0] : null;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <PageHeading
        eyebrow={`Admin / Orders / #${order.orderNumber}`}
        title={<span className="break-all">Order #{order.orderNumber}</span>}
        description={<span className="flex flex-wrap gap-2 pt-2"><OrderStatusBadge status={order.status} /><OrderPaymentBadge payment={payment} /></span>}
        action={<Link href="/admin/orders" className={backButtonClassName}>Back to Orders</Link>}
      />

      <div
        aria-busy={isFetching || isActionPending}
        className="mt-lg grid grid-cols-1 items-start gap-lg lg:grid-cols-[1.5fr_1fr]"
      >
        <div className="flex flex-col gap-lg min-w-0">
          <OrderFulfillment
            order={order}
            adminId={adminId}
            disabled={isActionPending}
          />

          <OrderTrackingForm
            order={order}
            adminId={adminId}
            disabled={isActionPending}
          />

          <OrderItems items={order.items ?? []} />

          <OrderStatusHistory history={order.statusHistory ?? []} />
        </div>

        <div className="flex flex-col gap-lg min-w-0">
          <OrderCustomer order={order} />

          <OrderPaymentRecord order={order} />

          <OrderCodCollection
            order={order}
            adminId={adminId}
            disabled={isActionPending}
          />

          <OrderCancellation
            order={order}
            adminId={adminId}
            disabled={isActionPending}
          />
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailClient({ orderId }) {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return <LoadingState />;
  }

  if (isError || !user?.id || user.role !== "ADMIN") {
    return (
      <div className="p-xl text-error">
        Unable to access admin order details.
      </div>
    );
  }

  if (typeof orderId !== "string" || !/^[a-f\d]{24}$/i.test(orderId)) {
    return (
      <div className="p-xl flex flex-col items-start gap-md">
        <p className="text-error">Invalid order ID.</p>

        <Link href="/admin/orders" className={backButtonClassName}>
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <OrderDetailContent
      key={`${user.id}-${orderId}`}
      adminId={user.id}
      orderId={orderId}
    />
  );
}
