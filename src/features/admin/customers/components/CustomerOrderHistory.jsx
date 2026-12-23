"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { useAdminCustomerOrders } from "@/hooks/use-admin-customers";

import OrderStatusBadge from "../../orders/components/OrderStatusBadge";

import OrderPaymentBadge from "../../orders/components/OrderPaymentBadge";

import OrderPagination from "../../orders/components/OrderPagination";

import { formatDate, formatPrice } from "../utils/customer-display";

const HEADERS = ["Order", "Date", "Order Status", "Payment Status", "Total"];

export default function CustomerOrderHistory({ adminId, customerId }) {
  const [page, setPage] = useState(1);

  const { data, isPending, isError, isFetching, refetch } =
    useAdminCustomerOrders(adminId, customerId, {
      page,
      limit: 10,
      sortOrder: "desc",
    });

  const orders = data?.orders ?? [];
  const totalPages = data?.pagination?.totalPages;

  useEffect(() => {
    if (typeof totalPages === "number" && page > Math.max(1, totalPages)) {
      setPage(Math.max(1, totalPages));
    }
  }, [page, totalPages]);

  return (
    <section
      aria-busy={isFetching}
      className="bg-surface border border-outline-variant
        rounded-lg overflow-hidden"
    >
      <div className="px-lg py-md border-b border-outline-variant">
        <h2 className="font-title text-title-md text-on-surface">
          Order History
        </h2>
      </div>

      {isPending ? (
        <div
          role="status"
          className="flex items-center justify-center
            gap-sm py-2xl text-on-surface-variant"
        >
          <LoaderCircle size={20} className="animate-spin" />
          Loading order history...
        </div>
      ) : isError ? (
        <div className="p-xl text-center">
          <p role="alert" className="text-error">
            Failed to load order history.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => refetch()}
            className="mt-md px-md py-sm bg-primary
              text-on-primary rounded disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table
              className="w-full min-w-162.5
                text-left border-collapse"
            >
              <thead>
                <tr className="border-b border-outline-variant bg-background">
                  {HEADERS.map((header, index) => (
                    <th
                      key={header}
                      scope="col"
                      className={`px-md py-sm font-label
                        text-label-sm text-on-surface-variant
                        whitespace-nowrap
                        ${index === 4 ? "text-right" : ""}`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-outline-variant">
                {!orders.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-md py-2xl text-center
                        text-body-sm text-on-surface-variant"
                    >
                      This customer has no orders.
                    </td>
                  </tr>
                )}

                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-md py-md">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-mono-sm
                          text-on-surface tabular-nums
                          whitespace-nowrap hover:underline"
                      >
                        #{order.orderNumber}
                      </Link>
                    </td>

                    <td
                      className="px-md py-md text-body-sm
                        text-on-surface-variant whitespace-nowrap"
                    >
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-md py-md">
                      <OrderStatusBadge status={order.status} />
                    </td>

                    <td className="px-md py-md">
                      <OrderPaymentBadge
                        payment={
                          order.payments?.length === 1
                            ? order.payments[0]
                            : null
                        }
                      />
                    </td>

                    <td
                      className="px-md py-md font-label
                        text-label-md text-on-surface
                        text-right tabular-nums whitespace-nowrap"
                    >
                      {formatPrice(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OrderPagination
            pagination={data?.pagination}
            onPageChange={setPage}
            isFetching={isFetching}
          />
        </>
      )}
    </section>
  );
}
