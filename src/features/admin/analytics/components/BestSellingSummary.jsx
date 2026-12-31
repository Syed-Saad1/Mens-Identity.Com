import Link from "next/link";
import { formatPrice } from "../utils/analytics-display";

export default function BestSellingSummary({
  products = [],
  totalProductRevenue = 0,
  isLoading = false,
  isError = false,
}) {
  const visibleProducts = products.slice(0, 3);
  const total = Number.isFinite(totalProductRevenue) ? totalProductRevenue : 0;
  const topRevenue = visibleProducts.reduce((sum, product) => sum + product.revenue, 0);
  const chartTotal = Math.max(total, topRevenue);
  const chartData = [
    ...visibleProducts.map((product, index) => ({
      label: product.productName,
      revenue: product.revenue,
      color: ["var(--color-primary)", "var(--color-secondary)", "var(--color-text-subtle)"][index],
    })),
    ...(total > topRevenue
      ? [{ label: "Other products", revenue: total - topRevenue, color: "var(--color-surface-container-high)" }]
      : []),
  ];
  let chartPosition = 0;
  const chartStops = chartData
    .map((item) => {
      const start = chartPosition;
      chartPosition += chartTotal > 0 ? (item.revenue / chartTotal) * 100 : 0;
      return `${item.color} ${start}% ${chartPosition}%`;
    })
    .join(", ");

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-outline-variant bg-surface p-4 lg:min-h-[475px] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-title text-title-md text-on-surface">
            Best selling
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant">This month</p>
        </div>
        <Link
          href="/admin/analytics"
          className="min-h-9 shrink-0 rounded-full bg-background px-3 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <p className="py-6 text-sm text-on-surface-variant" role="status">
          Loading product sales…
        </p>
      ) : isError ? (
        <p className="py-6 text-sm text-error" role="status">
          Product sales are unavailable.
        </p>
      ) : visibleProducts.length ? (
        <>
          <div className="mt-4 border-t border-outline-variant pt-4">
            <p className="text-2xl font-bold tabular-nums text-on-surface">
              {formatPrice(total)}
            </p>
            <p className="mt-1 text-xs text-on-surface-variant">
              Product revenue this month
            </p>
          </div>
          <ol className="mt-4 flex flex-col gap-2">
            {visibleProducts.map((product, index) => (
              <li
                key={product.productId ?? `${product.productName}-${index}`}
                className="flex min-w-0 items-center justify-between gap-2 rounded-full border border-outline-variant px-3 py-1.5"
              >
                <span
                  className="min-w-0 truncate text-xs text-on-surface-variant"
                  title={product.productName}
                >
                  {product.productName}
                </span>
                <span className="shrink-0 text-xs font-medium tabular-nums text-on-surface">
                  {formatPrice(product.revenue)}
                </span>
              </li>
            ))}
          </ol>
          {total > 0 && (
            <div className="mt-auto flex justify-center pt-5">
              <div
                role="img"
                aria-label={`Monthly product revenue: ${chartData.map((item) => `${item.label} ${formatPrice(item.revenue)}`).join(", ")}`}
                className="relative size-24 rounded-full"
                style={{ background: `conic-gradient(${chartStops})` }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full bg-surface"
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="py-6 text-sm text-on-surface-variant">
          No completed product sales this month.
        </p>
      )}
    </section>
  );
}
