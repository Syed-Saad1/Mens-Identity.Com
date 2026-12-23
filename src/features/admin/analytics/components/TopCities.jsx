import { formatPrice } from "../utils/analytics-display";

export default function TopCities({ cities = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-md text-on-surface">
        Top Cities in Pakistan
      </h2>

      <div className="divide-y divide-outline-variant">
        {cities.map((item) => (
          <div
            key={item.city}
            className="py-sm flex flex-wrap items-center justify-between gap-sm"
          >
            <span className="text-body-md text-on-surface wrap-break-word">
              {item.city}
            </span>

            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {formatPrice(item.revenue)} ({item.percentage}%)
            </span>
          </div>
        ))}

        {cities.length === 0 && (
          <p className="py-sm text-body-sm text-on-surface-variant">
            No city revenue data for this month.
          </p>
        )}
      </div>
    </section>
  );
}
