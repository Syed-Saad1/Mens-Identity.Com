import Link from "next/link";

import { formatPrice, formatNumber } from "../utils/analytics-display";

const cardClass =
  "bg-surface border border-outline-variant rounded-lg p-lg flex flex-col gap-xs";

const labelClass = "font-label text-label-sm text-on-surface-variant";

const valueClass = "font-headline text-headline-md tabular-nums break-words";

export default function DashboardMetrics({ metrics, days }) {
  const growth = metrics.revenueGrowth;

  const growthLabel =
    growth === null
      ? "No prior revenue"
      : `${growth > 0 ? "+" : ""}${growth}% vs prior period`;

  const growthColor =
    growth > 0
      ? "text-success"
      : growth < 0
        ? "text-error"
        : "text-on-surface-variant";

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
      <article className={cardClass}>
        <span className={labelClass}>{days}-Day Revenue</span>

        <span className={`${valueClass} text-on-surface`}>
          {formatPrice(metrics.revenue)}
        </span>

        <span className={`text-body-sm font-label ${growthColor}`}>
          {growthLabel}
        </span>
      </article>

      <article className={cardClass}>
        <span className={labelClass}>Total Orders</span>

        <span className={`${valueClass} text-on-surface`}>
          {formatNumber(metrics.totalOrders)}
        </span>

        <span className="text-body-sm text-on-surface-variant tabular-nums">
          Avg order {formatPrice(metrics.averageOrderValue)}
        </span>
      </article>

      <article className={cardClass}>
        <span className={labelClass}>Pending Stripe Payments</span>

        <span className={`${valueClass} text-on-accent-container`}>
          {formatNumber(metrics.pendingStripePayments)}
        </span>

        <Link
          href="/admin/payments"
          className="text-body-sm text-on-accent-container hover:underline"
        >
          Review pending payments
        </Link>
      </article>

      <article className={cardClass}>
        <span className={labelClass}>Low-Stock Variants</span>

        <span className={`${valueClass} text-error`}>
          {formatNumber(metrics.lowStockVariants)}
        </span>

        <Link
          href="/admin/products"
          className="text-body-sm text-on-surface-variant hover:underline"
        >
          SKUs below {metrics.lowStockThreshold} units
        </Link>
      </article>
    </section>
  );
}
