import { CheckCircle2 } from "lucide-react";

import { STATUS_LABELS } from "../utils/order-management";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date(date));

export default function OrderStatusHistory({ history = [] }) {
  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg"
    >
      <h2 className="font-title text-title-md mb-lg">Order Status History</h2>

      {!history.length && (
        <p className="text-body-sm text-on-surface-variant">
          No status history available.
        </p>
      )}

      <ol>
        {history.map((item, index) => (
          <li key={item.id} className="flex items-start gap-md">
            <div className="flex flex-col items-center self-stretch">
              <CheckCircle2 size={20} className="text-success shrink-0" />

              {index < history.length - 1 && (
                <div className="w-px flex-1 bg-outline-variant" />
              )}
            </div>

            <div className="pb-lg min-w-0">
              <p className="font-label text-label-md">
                {item.previousStatus && (
                  <>{STATUS_LABELS[item.previousStatus]} → </>
                )}

                {STATUS_LABELS[item.newStatus] ?? item.newStatus}
              </p>

              <p className="text-body-sm text-on-surface-variant">
                {formatDate(item.createdAt)}
              </p>

              {item.note && (
                <p className="text-body-sm mt-xs wrap-break-word">
                  {item.note}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
