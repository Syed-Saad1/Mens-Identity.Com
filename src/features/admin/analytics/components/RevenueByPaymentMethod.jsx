import { formatPrice } from "../utils/analytics-display";

const METHOD_STYLES = {
  COD: {
    label: "Cash on Delivery (COD)",
    color: "bg-primary",
  },
  STRIPE: {
    label: "Stripe",
    color: "bg-accent",
  },
  BANK_TRANSFER: {
    label: "Bank Transfer",
    color: "bg-slate-400",
  },
};

export default function RevenueByPaymentMethod({ data = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-md text-on-surface">
        Revenue by Payment Method
      </h2>

      <div className="flex flex-col gap-md">
        {data.map((item) => {
          const method = METHOD_STYLES[item.method];

          const percentage = Math.min(100, Math.max(0, item.percentage));

          const label = method?.label ?? item.label;

          return (
            <div key={item.method}>
              <div className="flex flex-wrap justify-between gap-xs text-body-md mb-xs">
                <span className="text-on-surface">
                  {label} — {percentage}%
                </span>

                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {formatPrice(item.revenue)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={`${label} revenue share`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage}
                className="w-full h-3 bg-background rounded-full overflow-hidden border border-outline-variant"
              >
                <div
                  className={`h-full ${method?.color ?? "bg-slate-400"}`}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}

        {data.length === 0 && (
          <p className="text-body-sm text-on-surface-variant">
            No collected revenue for this month.
          </p>
        )}
      </div>
    </section>
  );
}
