"use client";

import { useState } from "react";

import { RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";

import {
  useAdminDashboard,
  useAdminSalesAnalytics,
} from "@/hooks/use-admin-analytics";
import { useAdminCustomers } from "@/hooks/use-admin-customers";

import DashboardMetrics from "./DashboardMetrics";
import DailySalesChart from "./DailySalesChart";
import OrderStatusBreakdown from "./OrderStatusBreakdown";
import RecentOrders from "./RecentOrders";
import LowStockAlerts from "./LowStockAlerts";
import BestSellingSummary from "./BestSellingSummary";
import { SkeletonDashboard } from "@/components/ui/skeleton";
import { getCurrentPakistanMonth } from "../utils/analytics-display";

function DashboardContent({ user }) {
  const [days, setDays] = useState(7);

  const dashboardQuery = useAdminDashboard(
    user.id,
    { days },
  );
  const customersQuery = useAdminCustomers(user.id, {
    page: 1,
    limit: 1,
    sortOrder: "desc",
  });
  const salesQuery = useAdminSalesAnalytics(user.id, {
    month: getCurrentPakistanMonth(),
  });

  const { data, isPending, isError, isFetching, refetch } = dashboardQuery;
  const customerCount = customersQuery.data?.pagination?.total;
  const isRefreshing =
    dashboardQuery.isFetching ||
    customersQuery.isFetching ||
    salesQuery.isFetching;

  function refreshDashboard() {
    return Promise.all([
      dashboardQuery.refetch(),
      customersQuery.refetch(),
      salesQuery.refetch(),
    ]);
  }

  return (
    <div className="min-w-0 flex flex-col">
      <header className="flex flex-col gap-3 border-b border-outline-variant pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <nav aria-label="Breadcrumb" className="mb-1 text-xs text-on-surface-variant">
            <ol className="flex items-center gap-2">
              <li>Admin</li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="font-medium text-on-surface">Dashboard</li>
            </ol>
          </nav>
          <h1 className="text-xl font-semibold leading-tight tracking-tight text-on-surface sm:text-2xl">
            Dashboard
          </h1>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <select
            aria-label="Dashboard reporting period"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="min-h-11 rounded-lg border border-outline-variant bg-background px-3 font-label text-label-sm text-on-surface"
          >
            <option value={7}>Last 7 Days</option>
            <option value={14}>Last 14 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>

          <button
            type="button"
            onClick={refreshDashboard}
            disabled={isRefreshing}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-outline-variant bg-background disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {}
      <div
        className="mt-lg flex flex-col gap-xl"
        aria-busy={isFetching || customersQuery.isFetching || salesQuery.isFetching}
      >
        {isPending ? (
          <SkeletonDashboard />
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
            <DashboardMetrics
              metrics={data.metrics}
              days={data.period.days}
              customerCount={customerCount}
              salesTrend={data.dailySalesTrend}
            />

            <div className="grid grid-cols-1 gap-lg lg:grid-cols-[minmax(0,0.92fr)_minmax(0,2fr)]">
              <BestSellingSummary
                products={salesQuery.data?.bestSellingProducts}
                totalProductRevenue={salesQuery.data?.summary?.totalProductRevenue}
                isLoading={salesQuery.isPending}
                isError={salesQuery.isError}
              />
              <RecentOrders orders={data.recentOrders} />
            </div>

            <div className="grid grid-cols-1 gap-lg lg:grid-cols-[2fr_minmax(0,1fr)]">
              <DailySalesChart
                data={data.dailySalesTrend}
                period={data.period}
              />

              <OrderStatusBreakdown data={data.orderStatusBreakdown} />
            </div>

            {}
            <div className="grid grid-cols-1 gap-lg">
              <LowStockAlerts variants={data.lowStockAlerts} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function DashboardClient() {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return (
      <SkeletonDashboard />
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
