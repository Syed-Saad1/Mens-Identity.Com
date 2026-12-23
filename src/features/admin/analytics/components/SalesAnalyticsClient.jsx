"use client";

import { useState } from "react";

import { LoaderCircle } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";

import { useAdminSalesAnalytics } from "@/hooks/use-admin-analytics";

import RevenueByPaymentMethod from "./RevenueByPaymentMethod";

import TopCities from "./TopCities";

import BestSellingProducts from "./BestSellingProducts";

import { getCurrentPakistanMonth } from "../utils/analytics-display";

function SalesAnalyticsContent({ user }) {
  const [month, setMonth] = useState(getCurrentPakistanMonth);

  const { data, isPending, isError, isFetching, refetch } =
    useAdminSalesAnalytics(user.id, { month });

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {}
      <header className="bg-surface border-b border-outline-variant px-md lg:px-xl py-md flex flex-wrap items-center justify-between gap-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            Admin / Sales Analytics
          </p>

          <h1 className="font-headline text-headline-md text-on-surface">
            Sales &amp; Payment Analytics
          </h1>
        </div>

        <div className="flex items-center gap-sm">
          <input
            type="month"
            aria-label="Sales reporting month"
            value={month}
            min="2000-01"
            max={getCurrentPakistanMonth()}
            onChange={(event) => {
              const value = event.target.value;

              if (
                /^20\d{2}-(0[1-9]|1[0-2])$/.test(value) &&
                value <= getCurrentPakistanMonth()
              ) {
                setMonth(value);
              }
            }}
            className="px-md py-xs rounded bg-background border border-outline-variant font-label text-label-sm text-on-surface"
          />
        </div>
      </header>

      {}
      <main
        className="flex-1 p-md lg:p-xl flex flex-col gap-xl"
        aria-busy={isFetching}
      >
        {isPending ? (
          <div
            role="status"
            className="min-h-64 flex items-center justify-center gap-sm text-on-surface-variant"
          >
            <LoaderCircle size={20} className="animate-spin" />
            Loading sales analytics...
          </div>
        ) : isError || !data ? (
          <div
            role="alert"
            className="bg-surface border border-outline-variant rounded-lg p-lg flex flex-col items-center gap-md"
          >
            <p className="text-body-md text-error">
              Unable to load sales analytics.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="bg-primary text-on-primary px-lg py-sm rounded-lg disabled:opacity-50"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
              <RevenueByPaymentMethod data={data.revenueByPaymentMethod} />

              <TopCities cities={data.topCities} />
            </div>

            {}
            <BestSellingProducts products={data.bestSellingProducts} />
          </>
        )}
      </main>
    </div>
  );
}

export default function SalesAnalyticsClient() {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return (
      <div role="status" className="min-h-64 flex items-center justify-center">
        <LoaderCircle size={24} className="animate-spin" />

        <span className="sr-only">Loading administrator session</span>
      </div>
    );
  }

  if (isError || !user?.id || user.role !== "ADMIN") {
    return (
      <div role="alert" className="p-xl text-error">
        Admin access required.
      </div>
    );
  }

  return <SalesAnalyticsContent key={user.id} user={user} />;
}
