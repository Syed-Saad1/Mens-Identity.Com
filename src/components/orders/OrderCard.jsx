import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";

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
  const remainingItems = Math.max(0, (order.items?.length ?? 0) - 1);

  return (
    <article className="border-b border-divider py-4 last:border-b-0">
      <div className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 sm:grid-cols-[56px_minmax(0,1fr)_auto_auto]">
        <div className="flex size-14 items-center justify-center overflow-hidden rounded-sm bg-surface-container-low">
          {firstItem?.image ? (
            <Image
              src={firstItem.image}
              alt={firstItem.productName ?? "Ordered product"}
              width={56}
              height={56}
              className="size-full object-contain"
            />
          ) : (
            <Package size={20} className="text-on-surface-variant" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0">
          <Link
            href={`/orders/${order.id}`}
            className="block break-words text-sm font-medium text-on-surface hover:underline"
          >
            {firstItem?.productName ?? "Order items"}
            {remainingItems > 0 && ` + ${remainingItems} more`}
          </Link>
          <p className="mt-1 text-xs leading-5 text-on-surface-variant">
            Ordered {formatOrderDate(order.createdAt)}
            <span aria-hidden="true"> · </span>
            Order #{order.orderNumber}
          </p>
          <p className="text-xs leading-5 text-on-surface-variant">
            {formatPaymentMethod(payment?.method)} · {getPaymentLabel(payment)}
            {order.trackingNumber ? ` · ${order.trackingNumber}` : ""}
          </p>
        </div>

        <div className="col-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:col-auto sm:flex-col sm:items-start sm:gap-1">
          <OrderStatusBadge status={order.status} />
          <span className="text-sm font-medium tabular-nums text-on-surface sm:order-first">
            {formatPrice(order.totalAmount)}
          </span>
        </div>

        <Link
          href={`/orders/${order.id}`}
          className="col-start-2 inline-flex min-h-10 items-center justify-center rounded-sm border border-outline px-4 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-focus sm:col-auto"
        >
          View order
        </Link>
      </div>
    </article>
  );
}
