"use client";

import { useState } from "react";

import { LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";

import { useAdminDashboard } from "@/hooks/use-admin-analytics";

import DashboardMetrics from "./DashboardMetrics";
import DailySalesChart from "./DailySalesChart";
import OrderStatusBreakdown from "./OrderStatusBreakdown";
import RecentOrders from "./RecentOrders";
import LowStockAlerts from "./LowStockAlerts";

function DashboardContent({ user }) {
  const [days, setDays] = useState(7);

  const { data, isPending, isError, isFetching, refetch } = useAdminDashboard(
    user.id,
    { days },
  );

  return (
    <div className="min-w-0 flex flex-col">
      {}
      <header className="bg-surface border-b border-outline-variant px-md lg:px-xl py-md flex flex-wrap items-center justify-between gap-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            Admin / Overview
          </p>

          <h1 className="font-headline text-headline-md text-on-surface">
            Operations Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <select
            aria-label="Dashboard reporting period"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="px-md py-xs rounded bg-background border border-outline-variant font-label text-label-sm text-on-surface"
          >
            <option value={7}>Last 7 Days</option>
            <option value={14}>Last 14 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            className="p-sm rounded bg-background border border-outline-variant disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </button>

          <div className="flex items-center gap-xs px-md py-xs rounded bg-background border border-outline-variant">
            <ShieldCheck size={18} />

            <span className="font-label text-label-sm text-on-surface">
              {user.name || "Administrator"}
            </span>
          </div>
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
            Loading dashboard...
          </div>
        ) : isError || !data ? (
          <div
            role="alert"
            className="bg-surface border border-outline-variant rounded-lg p-lg flex flex-col items-center gap-md"
          >
            <p className="text-body-md text-error">
              Unable to load dashboard statistics.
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
            <DashboardMetrics metrics={data.metrics} days={data.period.days} />

            {}
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-lg">
              <DailySalesChart
                data={data.dailySalesTrend}
                period={data.period}
              />

              <OrderStatusBreakdown data={data.orderStatusBreakdown} />
            </div>

            {}
            <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-lg">
              <RecentOrders orders={data.recentOrders} />

              <LowStockAlerts variants={data.lowStockAlerts} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function DashboardClient() {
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

  return <DashboardContent key={user.id} user={user} />;
}
