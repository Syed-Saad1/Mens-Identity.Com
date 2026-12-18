"use client";

import { useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";

import PaymentFilters from "./PaymentFilters";
import PaymentTable from "./PaymentTable";
import PaymentPagination from "./PaymentPagination";
import { useAdminPayments } from "@/hooks/use-admin-payments";

export default function PaymentListClient() {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return (
      <div className="flex justify-center py-16">
        <LoaderCircle className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || user?.role !== "ADMIN") {
    return (
      <div className="p-6 text-sm text-red-600">
        Unable to access payment management.
      </div>
    );
  }

  return <PaymentListContent key={user.id} adminId={user.id} />;
}

function PaymentListContent({ adminId }) {
  const [page, setPage] = useState(1);
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");

  const params = {
    page,
    limit: 10,
    ...(method && { method }),
    ...(status && { status }),
  };

  const { data, isPending, isError, isFetching, error, refetch } =
    useAdminPayments(adminId, params);

  function handleFilterChange(filter) {
    setMethod(filter.method);
    setStatus(filter.status);
    setPage(1);
  }

  return (
    <div className="min-w-0">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 lg:px-8">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Admin / Payments
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-primary">
            Payment Management
          </h1>
        </div>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {/* Main Content */}
      <main className="flex flex-col gap-6 p-4 lg:p-8">
        <PaymentFilters
          method={method}
          status={status}
          onChange={handleFilterChange}
        />

        {isPending ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-16">
            <LoaderCircle className="size-5 animate-spin text-primary" />

            <span className="text-sm text-slate-500">Loading payments...</span>
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm font-semibold text-red-700">
              {error?.response?.data?.message ||
                error?.message ||
                "Failed to load payments."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-3 rounded-md bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <PaymentTable payments={data?.payments ?? []} />

            <PaymentPagination
              pagination={data?.pagination}
              onPageChange={setPage}
              isFetching={isFetching}
            />
          </>
        )}
      </main>
    </div>
  );
}
