import {
  Check,
  Clock,
  CheckCircle,
  Package,
  Truck,
  Bike,
  PackageCheck,
  XCircle,
  RotateCcw,
} from "lucide-react";

import {
  ORDER_PROGRESS,
  formatStatus,
  formatOrderDate,
} from "@/utils/order-display";

const icons = [Clock, CheckCircle, Package, Truck, Bike, PackageCheck];

export default function OrderTrackingTimeline({ tracking }) {
  const history = tracking.statusHistory ?? [];

  const isCancelled = tracking.status === "CANCELLED";

  const isReturned = tracking.status === "RETURNED";

  const isTerminal = isCancelled || isReturned;

  const currentIndex = ORDER_PROGRESS.indexOf(tracking.status);

  const terminalEvent = [...history]
    .reverse()
    .find((event) => event.newStatus === tracking.status);

  const TerminalIcon = isCancelled ? XCircle : RotateCcw;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 lg:p-8">
      {isTerminal && (
        <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
          <TerminalIcon
            size={28}
            className={isCancelled ? "text-red-700" : "text-amber-700"}
          />

          <div>
            <h2 className="font-semibold">
              {isCancelled ? "Order Cancelled" : "Order Returned"}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              {terminalEvent
                ? formatOrderDate(terminalEvent.createdAt, true)
                : "Order progress has ended."}
            </p>
          </div>
        </div>
      )}

      <ol>
        {ORDER_PROGRESS.map((status, index) => {
          const event = [...history]
            .reverse()
            .find((entry) => entry.newStatus === status);

          const isCurrent = !isTerminal && status === tracking.status;

          const isCompleted =
            !isCurrent && (isTerminal ? Boolean(event) : index < currentIndex);

          const Icon = isCompleted ? Check : icons[index];

          return (
            <li
              key={status}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex gap-4 pb-8 last:pb-0"
            >
              {index < ORDER_PROGRESS.length - 1 && (
                <div
                  className={`absolute left-4.75 top-10 bottom-0 w-0.5 ${
                    isCompleted ? "bg-green-700" : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isCompleted
                    ? "bg-green-700 text-white"
                    : isCurrent
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-400"
                }`}
              >
                <Icon size={20} />
              </div>

              <div className="flex flex-col gap-1 pt-1">
                <h3
                  className={`text-sm lg:text-base font-semibold ${
                    isCompleted || isCurrent ? "text-primary" : "text-slate-400"
                  }`}
                >
                  {formatStatus(status)}
                </h3>

                <p className="text-xs lg:text-sm text-slate-500">
                  {event
                    ? formatOrderDate(event.createdAt, true)
                    : isCurrent
                      ? "Current status"
                      : isCompleted
                        ? "Completed"
                        : isTerminal
                          ? "Not reached"
                          : "Upcoming"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
