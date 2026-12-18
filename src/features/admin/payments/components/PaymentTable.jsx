import Link from "next/link";
import { Eye, CreditCard } from "lucide-react";
import PaymentStatusBadge from "./PaymentStatusBadge";

const PAYMENT_METHODS = {
  COD: "Cash on Delivery",
  STRIPE: "Stripe",
  BANK_TRANSFER: "Bank Transfer",
};

function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

function formatDate(value) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(new Date(value));
}

export default function PaymentTable({ payments = [] }) {
  if (!payments.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white py-16">
        <CreditCard className="mb-3 size-10 text-slate-400" />

        <h3 className="font-semibold text-primary">No payments found</h3>

        <p className="mt-1 text-sm text-slate-500">
          No payments match the selected filters.
        </p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-slate-200 bg-background">
            <tr>
              {[
                "Order ID",
                "Customer",
                "Method & Reference",
                "Payment Status",
                "Amount",
                "Action",
              ].map((heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-500 ${
                    index >= 4 ? "text-right" : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="transition-colors hover:bg-slate-50"
              >
                <td className="whitespace-nowrap px-4 py-4">
                  <p className="font-mono text-xs font-medium text-primary">
                    {payment.order?.orderNumber ?? "Unavailable"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(payment.createdAt)}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <p className="text-sm font-medium text-primary">
                    {payment.order?.user?.name ?? "Customer unavailable"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {payment.order?.user?.email ?? "—"}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <p className="whitespace-nowrap text-xs font-semibold text-primary">
                    {PAYMENT_METHODS[payment.method] ?? "Unavailable"}
                  </p>

                  <p
                    title={payment.transactionRef ?? undefined}
                    className="mt-1 max-w-44 truncate font-mono text-xs text-slate-500"
                  >
                    {payment.transactionRef ?? "No reference"}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <PaymentStatusBadge
                    status={payment.status}
                    method={payment.method}
                  />
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-semibold tabular-nums text-primary">
                  {formatPrice(payment.amount)}
                </td>

                <td className="px-4 py-4 text-right">
                  <Link
                    href={`/admin/payments/${payment.id}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white"
                  >
                    <Eye className="size-4" />
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
