"use client";

import { useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";

import { useOrders } from "@/hooks/use-orders";

import { ORDER_STATUSES, formatStatus } from "@/utils/order-display";

import CustomerOrderGuard, { OrderPageMessage } from "./CustomerOrderGuard";

import AccountOrderLayout from "./AccountOrderLayout";
import OrderCard from "./OrderCard";

export default function OrdersClient() {
  return (
    <CustomerOrderGuard>
      {(user) => <OrdersContent key={user.id} user={user} />}
    </CustomerOrderGuard>
  );
}

function OrdersContent({ user }) {
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: 10,
    ...(status !== "ALL" && { status }),
  };

  const { data, isPending, isError, isFetching, refetch } = useOrders(
    user.id,
    params,
  );

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  function handleFilter(value) {
    setStatus(value);
    setPage(1);
  }

  return (
    <div className="min-h-dvh bg-background text-on-background">
      <AccountOrderLayout user={user}>
        <section className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl lg:text-[32px] font-bold">My Orders</h1>

            <p className="text-sm text-slate-500 mt-2">
              Track deliveries and view your order and payment details.
            </p>
          </div>

          <div className="flex gap-4 overflow-x-auto border-b border-slate-200">
            {["ALL", ...ORDER_STATUSES].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                onClick={() => handleFilter(value)}
                className={`whitespace-nowrap pb-3 text-sm font-medium border-b-2 ${
                  status === value
                    ? "border-primary text-primary"
                    : "border-transparent text-slate-500"
                }`}
              >
                {value === "ALL" ? "All" : formatStatus(value)}
              </button>
            ))}
          </div>

          {isPending ? (
            <OrderPageMessage>Loading your orders...</OrderPageMessage>
          ) : isError ? (
            <OrderPageMessage onRetry={refetch}>
              Unable to load your orders.
            </OrderPageMessage>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center gap-4 text-center">
              <Package size={40} className="text-slate-400" />

              <h2 className="font-semibold">No orders found</h2>

              <p className="text-sm text-slate-500">
                {status === "ALL"
                  ? "You have not placed any orders yet."
                  : "No orders match this status."}
              </p>

              {status === "ALL" ? (
                <Link
                  href="/products"
                  className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
                >
                  Continue Shopping
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFilter("ALL")}
                  className="text-sm font-medium underline"
                >
                  View All Orders
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}

          {!isError && pagination?.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || isFetching}
                onClick={() => setPage((previous) => previous - 1)}
                className="border border-slate-200 bg-white rounded-lg px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((previous) => previous + 1)}
                className="border border-slate-200 bg-white rounded-lg px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </AccountOrderLayout>
    </div>
  );
}
