"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminOrders } from "@/hooks/use-admin-orders";

import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import OrderPagination from "./OrderPagination";

const PAGE_LIMIT = 10;

function OrderListContent({ adminId }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  // Debounce search requests
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  const params = {
    page,
    limit: PAGE_LIMIT,
    sortOrder: "desc",

    ...(debouncedSearch && {
      search: debouncedSearch,
    }),

    ...(status && {
      status,
    }),

    ...(paymentStatus && {
      paymentStatus,
    }),
  };

  const { data, isPending, isFetching, isError, refetch } = useAdminOrders(
    adminId,
    params,
  );

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  const totalPages = pagination?.totalPages;

  // Handle pages that become unavailable after data changes
  useEffect(() => {
    if (typeof totalPages === "number" && page > Math.max(1, totalPages)) {
      setPage(Math.max(1, totalPages));
    }
  }, [page, totalPages]);

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handlePaymentStatusChange = (value) => {
    setPaymentStatus(value);
    setPage(1);
  };

  return (
    <div className="flex flex-col min-w-0">
      {/* Stitch Header */}
      <header
        className="bg-surface border-b border-outline-variant
          px-md lg:px-xl py-md flex flex-wrap
          items-center justify-between gap-md"
      >
        <div>
          <p
            className="font-label text-label-sm
              text-on-surface-variant"
          >
            Admin / Orders
          </p>

          <h1
            className="font-headline text-headline-md
              text-on-surface"
          >
            Order Management
          </h1>
        </div>
      </header>

      <main
        className="flex-1 p-md lg:p-xl
          flex flex-col gap-lg"
      >
        {/* Search and Filters */}
        <OrderFilters
          search={search}
          status={status}
          paymentStatus={paymentStatus}
          onSearchChange={setSearch}
          onStatusChange={handleStatusChange}
          onPaymentStatusChange={handlePaymentStatusChange}
        />

        {/* Orders Section */}
        <section
          aria-busy={isFetching}
          className="bg-surface border
            border-outline-variant rounded-lg overflow-hidden"
        >
          {isPending ? (
            <div
              role="status"
              className="flex items-center justify-center
                gap-sm py-2xl text-body-sm
                text-on-surface-variant"
            >
              <LoaderCircle size={20} className="animate-spin" />
              Loading orders...
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-col items-center
                gap-md py-2xl px-md"
            >
              <p className="text-body-md text-error">Failed to load orders.</p>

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
            </div>
          ) : (
            <>
              <OrderTable orders={orders} />

              <OrderPagination
                pagination={pagination}
                onPageChange={setPage}
                isFetching={isFetching}
              />
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default function OrderListClient() {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return (
      <div role="status" className="flex justify-center p-xl">
        <LoaderCircle
          size={24}
          className="animate-spin text-on-surface-variant"
        />
      </div>
    );
  }

  if (isError || !user?.id || user.role !== "ADMIN") {
    return (
      <div className="p-xl text-body-md text-error">
        Unable to access admin orders.
      </div>
    );
  }

  return <OrderListContent key={user.id} adminId={user.id} />;
}
