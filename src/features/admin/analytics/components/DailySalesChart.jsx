"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  Tooltip,
} from "recharts";

import {
  formatPrice,
  formatShortDate,
  formatWeekday,
  formatPeriod,
} from "../utils/analytics-display";

export default function DailySalesChart({ data = [], period }) {
  const highestRevenue = Math.max(0, ...data.map((item) => item.revenue));

  const peakIndex = data.findIndex(
    (item) => highestRevenue > 0 && item.revenue === highestRevenue,
  );

  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg p-lg flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <h2 className="font-title text-title-md text-on-surface">
          Daily Sales Trend (PKR)
        </h2>

        <span className="font-label text-label-sm text-on-surface-variant">
          {formatPeriod(period)}
        </span>
      </div>

      <div className="h-44 w-full min-w-0 border-b border-outline-variant">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 12,
              right: 4,
              left: 4,
              bottom: 0,
            }}
          >
            <XAxis
              dataKey="date"
              tickFormatter={
                period.days === 7 ? formatWeekday : formatShortDate
              }
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              interval="preserveStartEnd"
              minTickGap={12}
            />

            <Tooltip
              labelFormatter={formatShortDate}
              formatter={(value) => [formatPrice(value), "Revenue"]}
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />

            <Bar
              dataKey="revenue"
              maxBarSize={36}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            >
              {data.map((item, index) => (
                <Cell
                  key={item.date}
                  fill={index === peakIndex ? "#f97316" : "#111827"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {highestRevenue === 0 && (
        <p className="text-body-sm text-on-surface-variant">
          No collected revenue for this period.
        </p>
      )}
    </section>
  );
}
