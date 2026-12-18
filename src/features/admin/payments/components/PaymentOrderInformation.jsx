import { ShoppingBag, UserRound, AlertTriangle } from "lucide-react";

import {
  formatPaymentAmount,
  formatPaymentDate,
  formatPaymentStatus,
} from "@/utils/payment-display";

export default function PaymentOrderInformation({ payment }) {
  const order = payment.order;
  const customer = order?.user;

  const amountMatches =
    order &&
    payment.amount === order.totalAmount &&
    payment.currency === order.currency;

  return (
    <section className="min-w-0 space-y-6 rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2">
        <ShoppingBag className="size-5 text-primary" />

        <h2 className="font-semibold text-primary">Order Information</h2>
      </div>

      <div className="rounded-lg border border-slate-200 bg-background p-4">
        <p className="text-xs text-slate-500">Order Expected Total</p>

        <p className="mt-2 text-2xl font-bold tabular-nums text-primary">
          {formatPaymentAmount(order?.totalAmount, order?.currency)}
        </p>

        {order && (
          <p
            className={`mt-2 text-xs font-medium ${
              amountMatches ? "text-green-700" : "text-red-600"
            }`}
          >
            {amountMatches
              ? "Payment amount matches order total"
              : "Payment amount or currency mismatch"}
          </p>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        <DetailRow label="Order Number" value={order?.orderNumber} />

        <DetailRow label="Order ID" value={payment.orderId} />

        <DetailRow
          label="Order Status"
          value={formatPaymentStatus(order?.status)}
        />

        <DetailRow
          label="Order Created"
          value={formatPaymentDate(order?.createdAt)}
        />

        {payment.method === "STRIPE" && (
          <DetailRow
            label="Payment Deadline"
            value={formatPaymentDate(order?.paymentExpiresAt)}
          />
        )}
      </div>

      <div className="border-t border-slate-200 pt-5">
        <div className="mb-4 flex items-center gap-2">
          <UserRound className="size-5 text-primary" />

          <h2 className="font-semibold text-primary">Customer Information</h2>
        </div>

        {!customer && (
          <div className="mb-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle className="size-4 shrink-0 text-amber-600" />

            <p className="text-xs text-amber-800">
              Customer unavailable. The original payment and order records have
              been preserved.
            </p>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          <DetailRow
            label="Customer Name"
            value={customer?.name ?? "Unavailable"}
          />

          <DetailRow label="Email" value={customer?.email} />

          <DetailRow label="Customer ID" value={order?.userId} />
        </div>
      </div>
    </section>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-start gap-4 py-3">
      <span className="text-xs text-slate-500">{label}</span>

      <span className="break-all text-right text-xs font-medium text-primary">
        {value ?? "—"}
      </span>
    </div>
  );
}
