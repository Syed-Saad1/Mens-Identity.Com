import { History } from "lucide-react";

import {
  formatPaymentAmount,
  formatPaymentDate,
  formatPaymentStatus,
} from "@/utils/payment-display";

const ATTEMPT_STYLES = {
  CREATED: "bg-slate-100 text-slate-700",
  OPEN: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-amber-100 text-amber-800",
  SUCCEEDED: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  EXPIRED: "bg-slate-100 text-slate-600",
};

export default function PaymentAttempts({ attempts = [] }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <div className="flex items-center gap-2">
          <History className="size-5 text-primary" />

          <h2 className="font-semibold text-primary">Payment Attempts</h2>
        </div>

        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium">
          {attempts.length} Attempts
        </span>
      </div>

      {!attempts.length ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No Stripe payment attempts recorded.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-background">
              <tr>
                {[
                  "Attempt",
                  "Stripe Reference",
                  "Amount",
                  "Status",
                  "Created At",
                  "Expires At",
                  "Completed At",
                  "Failure Reason",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {attempts.map((attempt) => (
                <tr key={attempt.id} className="hover:bg-slate-50">
                  <td className="px-4 py-4 text-sm font-semibold">
                    #{attempt.attemptNumber}
                  </td>

                  <td className="px-4 py-4">
                    <p
                      title={attempt.stripeCheckoutSessionId}
                      className="max-w-48 truncate font-mono text-xs text-primary"
                    >
                      {attempt.stripeCheckoutSessionId ?? "No session"}
                    </p>

                    <p
                      title={attempt.stripePaymentIntentId}
                      className="mt-1 max-w-48 truncate font-mono text-xs text-slate-500"
                    >
                      {attempt.stripePaymentIntentId ?? "No payment intent"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold tabular-nums">
                    {formatPaymentAmount(attempt.amount, attempt.currency)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`whitespace-nowrap rounded-sm px-2 py-1 text-xs font-semibold ${
                        ATTEMPT_STYLES[attempt.status] ??
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatPaymentStatus(attempt.status)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatPaymentDate(attempt.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatPaymentDate(attempt.expiresAt)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatPaymentDate(attempt.completedAt)}
                  </td>

                  <td className="min-w-40 px-4 py-4 text-xs text-slate-500">
                    {attempt.failureReason ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
