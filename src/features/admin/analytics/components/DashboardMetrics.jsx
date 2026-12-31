import Link from "next/link";

import { formatNumber, formatPrice } from "../utils/analytics-display";

const metricCardClass =
  "flex min-h-48 min-w-0 flex-col rounded-lg border border-outline-variant bg-surface p-4 sm:p-5";

export default function DashboardMetrics({
  metrics,
  days,
  customerCount,
  salesTrend = [],
}) {
  const trend = salesTrend.slice(-14);
  const peakSales = Math.max(0, ...trend.map((day) => day.revenue));

  return (
    <section
      aria-label="Dashboard overview metrics"
      className="grid grid-cols-1 gap-md sm:grid-cols-3"
    >
      <article className={metricCardClass}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-title text-title-sm text-on-surface">Total sales</h2>
          <p className="text-right font-headline text-headline-sm font-bold tabular-nums text-on-surface">
            {formatPrice(metrics.revenue)}
          </p>
        </div>
        <p className="mt-1 text-xs font-medium text-on-surface-variant">
          Last {days} days
        </p>
        <p className="mt-1 text-xs text-on-surface-variant">
          {metrics.revenueGrowth === null
            ? "No prior period comparison"
            : `${metrics.revenueGrowth > 0 ? "+" : ""}${metrics.revenueGrowth}% vs prior period`}
        </p>
        {trend.length > 0 && peakSales > 0 && (
          <div
            className="mt-auto flex h-11 items-end gap-1 pt-3"
            role="img"
            aria-label={`Sales activity over the most recent ${trend.length} days`}
          >
            {trend.map((day) => (
              <span
                key={day.date}
                className="min-w-1 flex-1 rounded-t-sm bg-primary/80"
                style={{ height: `${Math.max(8, (day.revenue / peakSales) * 100)}%` }}
                title={`${day.date}: ${formatPrice(day.revenue)}`}
              />
            ))}
          </div>
        )}
      </article>

      <article className={metricCardClass}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-title text-title-sm text-on-surface">Customers</h2>
          <p className="font-headline text-headline-sm font-bold tabular-nums text-on-surface">
            {Number.isFinite(customerCount) ? formatNumber(customerCount) : "—"}
          </p>
        </div>
        <p className="mt-1 text-xs font-medium text-on-surface-variant">
          Registered accounts
        </p>
        <Link
          href="/admin/customers"
          className="mt-auto self-start pt-4 text-xs font-medium text-on-accent-container hover:underline"
        >
          View customers
        </Link>
      </article>

      <article className={metricCardClass}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-title text-title-sm text-on-surface">Orders</h2>
          <p className="font-headline text-headline-sm font-bold tabular-nums text-on-surface">
            {formatNumber(metrics.totalOrders)}
          </p>
        </div>
        <p className="mt-1 text-xs font-medium text-on-surface-variant">
          Last {days} days
        </p>
        <p className="mt-auto pt-4 text-xs text-on-surface-variant">
          Average order {formatPrice(metrics.averageOrderValue)}
        </p>
      </article>
    </section>
  );
}
