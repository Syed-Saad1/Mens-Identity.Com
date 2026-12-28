"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminOrders } from "@/hooks/use-admin-orders";

import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import OrderPagination from "./OrderPagination";
import PageHeading from "@/components/layout/PageHeading";

const PAGE_LIMIT = 10;

function OrderListContent({ adminId }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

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

  if (
    !isFetching &&
    !isError &&
    Number.isInteger(totalPages) &&
    page > Math.max(1, totalPages)
  ) {
    setPage(Math.max(1, totalPages));
  }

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
      {}
      <PageHeading eyebrow="Admin / Orders" title="Order Management" />

      <div className="mt-lg flex flex-col gap-lg">
        {}
        <OrderFilters
          search={search}
          status={status}
          paymentStatus={paymentStatus}
          onSearchChange={setSearch}
          onStatusChange={handleStatusChange}
          onPaymentStatusChange={handlePaymentStatusChange}
        />

        {}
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
      </div>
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
