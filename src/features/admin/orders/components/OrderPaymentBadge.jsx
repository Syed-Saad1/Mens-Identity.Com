import PaymentStatusBadge from "@/features/admin/payments/components/PaymentStatusBadge";

export default function OrderPaymentBadge({ payment }) {
  if (!payment) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-sm bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
        No payment record
      </span>
    );
  }

  return <PaymentStatusBadge status={payment.status} method={payment.method} />;
}
