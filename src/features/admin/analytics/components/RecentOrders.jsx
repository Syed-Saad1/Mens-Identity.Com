import Link from "next/link";

import OrderStatusBadge from "@/features/admin/orders/components/OrderStatusBadge";

import OrderPaymentBadge from "@/features/admin/orders/components/OrderPaymentBadge";

import { formatPrice } from "../utils/analytics-display";

const columns = [
  "Order",
  "Customer",
  "Order Status",
  "Payment Status",
  "Total",
];

export default function RecentOrders({ orders = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg overflow-hidden">
      <div className="px-lg py-md border-b border-outline-variant flex items-center justify-between">
        <h2 className="font-title text-title-md text-on-surface">
          Recent Orders
        </h2>

        <Link
          href="/admin/orders"
          className="font-label text-label-md text-on-accent-container hover:underline"
        >
          Manage All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-155 text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-background">
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-md py-sm font-label text-label-sm text-on-surface-variant ${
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
                  <td className="px-md py-sm font-mono text-mono-sm text-on-surface tabular-nums">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="hover:underline"
                    >
                      #{order.orderNumber}
                    </Link>
                  </td>

                  <td className="px-md py-sm text-body-sm text-on-surface">
                    {order.customer?.name ?? "Customer unavailable"}
                  </td>

                  <td className="px-md py-sm">
                    <OrderStatusBadge status={order.status} />
                  </td>

                  <td className="px-md py-sm">
                    <OrderPaymentBadge payment={payment} />
                  </td>

                  <td className="px-md py-sm font-label text-label-md text-on-surface text-right tabular-nums whitespace-nowrap">
                    {formatPrice(order.totalAmount)}
                  </td>
                </tr>
              );
            })}

            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-lg text-center text-body-sm text-on-surface-variant"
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
