import Link from "next/link";

export default function LowStockAlerts({ variants = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg overflow-hidden">
      <div className="px-lg py-md border-b border-outline-variant flex items-center justify-between">
        <h2 className="font-title text-title-md text-on-surface">
          Low-Stock Alerts
        </h2>

        <Link
          href="/admin/products"
          className="font-label text-label-md text-on-accent-container hover:underline"
        >
          Restock
        </Link>
      </div>

      <div className="divide-y divide-outline-variant">
        {variants.map((variant) => {
          const stockColor =
            variant.stock <= 2
              ? "bg-error-container text-on-error-container"
              : "bg-warning-container text-on-warning-container";

          return (
            <div
              key={variant.id}
              className="p-md flex items-center justify-between gap-sm"
            >
              <div className="min-w-0">
                <Link
                  href={`/admin/products/${variant.productId}`}
                  className="font-label text-label-md text-on-surface hover:underline wrap-break-word"
                >
                  {variant.product?.name ?? "Product unavailable"}
                  {" • "}
                  {variant.name}
                </Link>

                <p className="font-mono text-mono-sm text-on-surface-variant break-all">
                  {variant.sku}
                </p>
              </div>

              <span
                className={`shrink-0 px-sm py-xs rounded-sm font-label text-label-sm tabular-nums ${stockColor}`}
              >
                {variant.stock === 0 ? "Out of stock" : `${variant.stock} left`}
              </span>
            </div>
          );
        })}

        {variants.length === 0 && (
          <p className="p-lg text-body-sm text-on-surface-variant">
            No low-stock variants.
          </p>
        )}
      </div>
    </section>
  );
}
