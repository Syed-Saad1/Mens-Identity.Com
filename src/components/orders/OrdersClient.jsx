"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";

import { useOrders } from "@/hooks/use-orders";
import { ORDER_STATUSES, formatStatus } from "@/utils/order-display";

import CustomerOrderGuard, { OrderPageMessage } from "./CustomerOrderGuard";
import AccountOrderLayout from "./AccountOrderLayout";
import OrderCard from "./OrderCard";
import { SkeletonRows } from "@/components/ui/skeleton";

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
    <div className="bg-surface text-on-surface">
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em]">
            My Account
          </h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">
              Men’s Identity
            </Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span aria-current="page">My Account</span>
          </nav>
        </div>
      </header>

      <AccountOrderLayout>
        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Orders</h2>
            <label className="flex items-center gap-2 text-xs text-on-surface-variant">
              Filter
              <select
                aria-label="Filter orders by status"
                value={status}
                onChange={(event) => handleFilter(event.target.value)}
                className="min-h-10 rounded-sm border border-input-border bg-surface px-3 text-sm text-on-surface focus-visible:outline-focus"
              >
                {["ALL", ...ORDER_STATUSES].map((value) => (
                  <option key={value} value={value}>
                    {value === "ALL" ? "All orders" : formatStatus(value)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {isPending ? (
            <SkeletonRows count={4} />
          ) : isError ? (
            <OrderPageMessage onRetry={refetch}>
              Unable to load your orders.
            </OrderPageMessage>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-sm bg-surface-container-low p-8 text-center">
              <Package size={36} className="text-on-surface-variant" aria-hidden="true" />
              <h3 className="font-semibold">No orders found</h3>
              <p className="text-sm text-on-surface-variant">
                {status === "ALL"
                  ? "You have not placed any orders yet."
                  : "No orders match this status."}
              </p>
              {status === "ALL" ? (
                <Link
                  href="/products"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm bg-primary px-5 text-sm font-medium text-on-primary focus-visible:outline-focus"
                >
                  Continue shopping
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFilter("ALL")}
                  className="min-h-10 text-sm font-medium text-on-surface underline underline-offset-2 focus-visible:outline-focus"
                >
                  View all orders
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-divider border-y border-divider">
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
                className="min-h-10 rounded-sm border border-outline px-4 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-on-surface-variant">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((previous) => previous + 1)}
                className="min-h-10 rounded-sm border border-outline px-4 text-sm disabled:opacity-40"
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
