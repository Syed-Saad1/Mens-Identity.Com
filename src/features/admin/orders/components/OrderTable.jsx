import Link from "next/link";

import OrderStatusBadge from "./OrderStatusBadge";
import OrderPaymentBadge from "./OrderPaymentBadge";

const HEADERS = [
  "Order ID",
  "Customer & City",
  "Method",
  "Order Status",
  "Payment Status",
  "Total (PKR)",
  "Action",
];

const PAYMENT_METHODS = {
  COD: "Cash on Delivery",
  STRIPE: "Stripe",
  BANK_TRANSFER: "Bank Transfer",
};

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString("en-PK")}`;

export default function OrderTable({ orders = [] }) {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-225
          text-left border-collapse"
      >
        <thead>
          <tr
            className="border-b border-outline-variant
              bg-background"
          >
            {HEADERS.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={`px-md py-sm font-label
                  text-label-sm text-on-surface-variant
                  whitespace-nowrap
                  ${index >= 5 ? "text-right" : ""}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-outline-variant">
          {orders.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="px-md py-2xl text-center
                  text-body-md text-on-surface-variant"
              >
                No orders found.
              </td>
            </tr>
          )}

          {orders.map((order) => {
            const payment =
              order.payments?.length === 1 ? order.payments[0] : null;

            return (
              <tr key={order.id}>
                {/* Order Number */}
                <td
                  className="px-md py-md font-mono
                    text-mono-sm text-on-surface
                    tabular-nums whitespace-nowrap"
                >
                  #{order.orderNumber}
                </td>

                {/* Customer & City */}
                <td className="px-md py-md">
                  <p
                    className="font-label text-label-md
                      text-on-surface"
                  >
                    {order.user?.name ?? "Customer unavailable"}
                  </p>

                  <p
                    className="text-body-sm
                      text-on-surface-variant"
                  >
                    {order.deliveryAddress?.city ?? "City unavailable"}
                  </p>
                </td>

                {/* Payment Method */}
                <td
                  className="px-md py-md text-body-sm
                    text-on-surface whitespace-nowrap"
                >
                  {PAYMENT_METHODS[payment?.method] ?? "Unavailable"}
                </td>

                {/* Order Status */}
                <td className="px-md py-md">
                  <OrderStatusBadge status={order.status} />
                </td>

                {/* Payment Status */}
                <td className="px-md py-md">
                  <OrderPaymentBadge payment={payment} />
                </td>

                {/* Total Amount */}
                <td
                  className="px-md py-md font-label
                    text-label-md text-on-surface
                    text-right tabular-nums whitespace-nowrap"
                >
                  {formatPrice(order.totalAmount)}
                </td>

                {/* Action */}
                <td className="px-md py-md text-right">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-label text-label-md
                      text-on-accent-container hover:underline"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
