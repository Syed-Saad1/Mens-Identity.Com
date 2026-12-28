"use client";

import { useState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminCustomers } from "@/hooks/use-admin-customers";

import CustomerFilters from "./CustomerFilters";
import CustomerTable from "./CustomerTable";

import OrderPagination from "../../orders/components/OrderPagination";
import PageHeading from "@/components/layout/PageHeading";

function CustomerListContent({ adminId }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  const params = {
    page,
    limit: 10,
    sortOrder: "desc",

    ...(debouncedSearch && {
      search: debouncedSearch,
    }),

    ...(status && {
      status,
    }),
  };

  const { data, isPending, isError, isFetching, refetch } = useAdminCustomers(
    adminId,
    params,
  );

  const totalPages = data?.pagination?.totalPages;

  if (
    !isFetching &&
    !isError &&
    Number.isInteger(totalPages) &&
    page > Math.max(1, totalPages)
  ) {
    setPage(Math.max(1, totalPages));
  }

  return (
    <div className="flex flex-col min-w-0">
      <PageHeading eyebrow="Admin / Customers" title="Customer Directory" />

      <div className="mt-lg flex flex-col gap-lg">
        <CustomerFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />

        <section
          aria-busy={isFetching}
          className="bg-surface border border-outline-variant
            rounded-lg overflow-hidden"
        >
          {isPending ? (
            <div
              role="status"
              className="flex items-center justify-center
                gap-sm py-2xl text-on-surface-variant"
            >
              <LoaderCircle size={20} className="animate-spin" />
              Loading customers...
            </div>
          ) : isError ? (
            <div className="p-xl text-center">
              <p role="alert" className="text-error">
                Failed to load customers.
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
              <CustomerTable customers={data?.customers ?? []} />

              <OrderPagination
                pagination={data?.pagination}
                onPageChange={setPage}
                isFetching={isFetching}
                itemLabel="customers"
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function CustomerListClient() {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return (
      <div role="status" className="flex justify-center p-xl">
        <LoaderCircle size={24} className="animate-spin" />
      </div>
    );
  }

  if (isError || !user?.id || user.role !== "ADMIN") {
    return (
      <p className="p-xl text-error">Unable to access customer management.</p>
    );
  }

  return <CustomerListContent key={user.id} adminId={user.id} />;
}
