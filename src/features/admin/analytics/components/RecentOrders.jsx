import Link from "next/link";

import OrderStatusBadge from "@/features/admin/orders/components/OrderStatusBadge";

import OrderPaymentBadge from "@/features/admin/orders/components/OrderPaymentBadge";

import { formatPrice } from "../utils/analytics-display";

const columns = [
  "Order",
  "Date",
  "Total",
  "Status",
];

const formatOrderDate = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-PK", {
        day: "2-digit",
        month: "short",
        timeZone: "Asia/Karachi",
      }).format(date);
};

export default function RecentOrders({ orders = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg overflow-hidden">
      <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3 sm:px-5">
        <h2 className="font-title text-title-md text-on-surface">
          Recent Orders
        </h2>

        <Link
          href="/admin/orders"
          className="inline-flex min-h-8 items-center rounded-full bg-background px-3 text-xs font-medium text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] table-fixed border-collapse text-left xl:min-w-0">
          <colgroup>
            <col className="w-[38%]" />
            <col className="w-[18%]" />
            <col className="w-[18%]" />
            <col className="w-[26%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-outline-variant bg-background">
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-2 py-2 font-label text-label-sm text-on-surface-variant ${
                    column === "Total" ? "text-right" : ""
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant">
            {orders.map((order) => {
              const payment =
                order.payments?.length === 1 ? order.payments[0] : null;

              return (
                <tr key={order.id}>
                  <td className="px-2 py-2 text-on-surface">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      title={`Open order ${order.orderNumber}`}
                      className="block truncate font-mono text-mono-sm tabular-nums hover:underline"
                    >
                      #{order.orderNumber}
                    </Link>
                    <span
                      className="mt-1 block truncate text-xs text-on-surface-variant"
                      title={order.customer?.name ?? "Customer unavailable"}
                    >
                      {order.customer?.name ?? "Customer unavailable"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-2 py-2 text-xs text-on-surface-variant">
                    {formatOrderDate(order.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-2 py-2 text-right font-label text-label-md tabular-nums text-on-surface">
                    {formatPrice(order.totalAmount)}
                  </td>

                  <td className="px-2 py-2">
                    <div className="flex flex-col items-start gap-1">
                      <OrderStatusBadge status={order.status} />
                      <OrderPaymentBadge payment={payment} />
                    </div>
                  </td>
                </tr>
              );
            })}

            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-4 text-center text-body-sm text-on-surface-variant"
                >
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
