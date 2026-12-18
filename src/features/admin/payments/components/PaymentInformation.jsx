import { CreditCard, ShieldCheck } from "lucide-react";

import PaymentStatusBadge from "./PaymentStatusBadge";

import {
  formatPaymentAmount,
  formatPaymentDate,
  formatPaymentMethod,
} from "@/utils/payment-display";

export default function PaymentInformation({ payment }) {
  return (
    <section className="min-w-0 space-y-5 rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CreditCard className="size-5 text-primary" />

          <h2 className="font-semibold text-primary">Payment Information</h2>
        </div>

        <PaymentStatusBadge status={payment.status} method={payment.method} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-background p-5">
        <p className="text-xs font-semibold text-slate-500">Payment Amount</p>

        <h3 className="mt-2 text-3xl font-bold tabular-nums text-primary">
          {formatPaymentAmount(payment.amount, payment.currency)}
        </h3>

        <p className="mt-2 text-xs text-slate-500">
          {formatPaymentMethod(payment.method)}
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        <DetailRow label="Payment ID" value={payment.id} mono />

        <DetailRow
          label="Payment Method"
          value={formatPaymentMethod(payment.method)}
        />

        <DetailRow
          label="Transaction Reference"
          value={payment.transactionRef}
          mono
        />

        <DetailRow
          label="Created At"
          value={formatPaymentDate(payment.createdAt)}
        />

        <DetailRow label="Paid At" value={formatPaymentDate(payment.paidAt)} />

        <DetailRow
          label="Verified At"
          value={formatPaymentDate(payment.verifiedAt)}
        />

        <DetailRow
          label="Refunded At"
          value={formatPaymentDate(payment.refundedAt)}
        />
      </div>

      {payment.rejectionReason && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <p className="text-xs font-semibold text-red-700">Rejection Reason</p>

          <p className="mt-1 wrap-break-word text-sm text-red-600">
            {payment.rejectionReason}
          </p>
        </div>
      )}

      {payment.method === "STRIPE" && (
        <div className="flex items-start gap-3 rounded-md border border-slate-200 bg-background p-4">
          <ShieldCheck className="size-5 shrink-0 text-green-600" />

          <div>
            <p className="text-sm font-semibold text-primary">
              Automatic Payment Verification
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Stripe payments are verified through secure webhook events. Manual
              approval is not required.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function DetailRow({ label, value, mono = false }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-start gap-4 py-3">
      <span className="text-xs text-slate-500">{label}</span>

      <span
        className={`break-all text-right text-xs font-medium text-primary ${
          mono ? "font-mono" : ""
        }`}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}
