import Link from "next/link";

import OrderStatusBadge from "./OrderStatusBadge";

import {
  formatPrice,
  formatOrderDate,
  formatPaymentMethod,
  getPaymentLabel,
} from "@/utils/order-display";

export default function OrderCard({ order }) {
  const payment = order.payments?.[0];
  const firstItem = order.items?.[0];

  const remainingItems = Math.max(0, order.items.length - 1);

  const canTrack = !["DELIVERED", "CANCELLED", "RETURNED"].includes(
    order.status,
  );

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/orders/${order.id}`}
          className="font-semibold hover:underline"
        >
          #{order.orderNumber}
        </Link>

        <OrderStatusBadge status={order.status} />

        <OrderStatusBadge
          status={payment?.status}
          label={`Payment: ${getPaymentLabel(payment)}`}
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-xs text-slate-500">
            Placed {formatOrderDate(order.createdAt)}
          </p>

          <p className="text-sm font-medium wrap-break-word">
            {firstItem?.productName ?? "Order items"}

            {remainingItems > 0 && ` + ${remainingItems} more items`}
          </p>

          <p className="text-xs text-slate-500">
            {formatPaymentMethod(payment?.method)}
            {" • "}
            {order.trackingNumber ||
              `Shipping ${formatPrice(order.shippingAmount)} included`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          <span className="font-semibold text-lg tabular-nums">
            {formatPrice(order.totalAmount)}
          </span>

          <Link
            href={
              canTrack ? `/orders/${order.id}/tracking` : `/orders/${order.id}`
            }
            className="min-h-10 px-4 bg-primary text-white rounded-lg flex items-center justify-center text-sm font-medium"
          >
            {canTrack ? "Track Order" : "View Details"}
          </Link>
        </div>
      </div>
    </article>
  );
}
