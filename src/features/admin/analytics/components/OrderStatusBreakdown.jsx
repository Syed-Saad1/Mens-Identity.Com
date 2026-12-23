import { formatNumber } from "../utils/analytics-display";

export default function OrderStatusBreakdown({ data = [] }) {
  return (
    <section className="bg-surface border border-outline-variant rounded-lg p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-md text-on-surface">
        Order Status Breakdown
      </h2>

      <div className="flex flex-col gap-sm">
        {data.map((item) => {
          const color =
            item.key === "delivered"
              ? "text-success"
              : item.key === "cancelled"
                ? "text-error"
                : "text-on-surface";

          return (
            <div
              key={item.key}
              className={`flex items-center justify-between gap-sm ${
                item.key === "cancelled"
                  ? "border-t border-outline-variant pt-sm"
                  : ""
              }`}
            >
              <span className="text-body-sm text-on-surface-variant">
                {item.label}
              </span>

              <span className={`font-mono text-mono-md tabular-nums ${color}`}>
                {formatNumber(item.count)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
