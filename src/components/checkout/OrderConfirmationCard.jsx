import Link from "next/link";
import { CheckCircle, Truck } from "lucide-react";

function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

function formatStatus(status) {
  if (!status) return "Unavailable";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function StatusCard({ label, status, description, warning = false }) {
  return (
    <div className="bg-background border border-slate-200 rounded-lg sm:rounded-xl p-2 sm:p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
      <div>
        <p className="text-[11px] text-slate-500">{label}</p>

        <p
          className={`text-xs sm:text-base font-semibold mt-1 ${
            warning ? "text-amber-900" : ""
          }`}
        >
          {formatStatus(status)}
        </p>
      </div>

      {description && (
        <span
          className={`hidden lg:inline-flex px-2 py-1 rounded text-[11px] font-medium ${
            warning
              ? "bg-amber-100 text-amber-900"
              : "bg-slate-100 border border-slate-200"
          }`}
        >
          {description}
        </span>
      )}
    </div>
  );
}

function SummaryRow({ label, amount }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
      <span className="text-slate-500">{label}</span>

      <span className="font-semibold tabular-nums">{formatPrice(amount)}</span>
    </div>
  );
}

export default function OrderConfirmationCard({ order, user }) {
  const payment = order.payments?.[0];

  const isCOD = payment?.method === "COD";
  const isBankTransfer = payment?.method === "BANK_TRANSFER";

  const isPaid = payment?.status === "PAID";

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = order.subtotal - order.discountAmount;

  const firstName = user?.name?.trim().split(/\s+/)[0];

  const paymentDescription = isPaid
    ? "Payment Received"
    : payment?.status === "UNDER_REVIEW"
      ? "Under Review"
      : payment?.status === "PENDING"
        ? isCOD
          ? "Pay on Delivery"
          : "Awaiting Payment"
        : null;

  const totalLabel = isPaid
    ? "Total Paid"
    : payment?.status === "PENDING" || payment?.status === "UNDER_REVIEW"
      ? "Total Payable"
      : "Order Total";

  return (
    <section className="bg-white border border-slate-200 rounded-xl lg:rounded-2xl p-6 lg:p-8 flex flex-col items-center text-center gap-4">
      <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-green-100 text-green-900 flex items-center justify-center">
        <CheckCircle className="w-7 h-7 lg:w-8 lg:h-8" />
      </div>

      <div className="flex flex-col gap-1">
        <span className="font-mono text-xs lg:text-sm text-slate-500 tabular-nums break-all">
          Order #{order.orderNumber}
        </span>

        <h1 className="hidden lg:block text-[32px] leading-10 font-bold">
          {firstName
            ? `Thank you, ${firstName}! Your order is placed.`
            : "Thank you! Your order is placed."}
        </h1>

        <h1 className="lg:hidden text-2xl font-semibold">Order Placed!</h1>

        <p className="text-xs lg:text-sm text-slate-500">
          Your order has been received successfully.
          {payment?.status === "PENDING" &&
            isCOD &&
            " Please pay in cash upon delivery."}
          {payment?.status === "PENDING" &&
            isBankTransfer &&
            " Bank transfer payment is pending. Do not transfer money until payment instructions are available."}
        </p>
      </div>

      <div className="w-full grid grid-cols-2 gap-2 lg:gap-4 lg:pt-4 lg:border-t lg:border-slate-200 text-left">
        <StatusCard
          label="Order Status"
          status={order.status}
          description={order.status === "PENDING" ? "Awaiting Confirm" : null}
        />

        <StatusCard
          label="Payment Status"
          status={payment?.status}
          description={paymentDescription}
          warning={["PENDING", "UNDER_REVIEW"].includes(payment?.status)}
        />
      </div>

      <div className="w-full bg-background border border-slate-200 rounded-lg lg:rounded-xl p-4 lg:p-6 flex flex-col gap-1 lg:gap-2 text-left">
        <h2 className="hidden lg:block font-semibold border-b border-slate-200 pb-2">
          Order Summary
        </h2>

        <SummaryRow label={`Subtotal (${itemCount} items)`} amount={subtotal} />

        <SummaryRow label="Flat Shipping" amount={order.shippingAmount} />

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-2 mt-1">
          <span className="text-sm lg:text-base font-semibold">
            {totalLabel}

            <span className="hidden lg:inline">
              {isCOD ? " (COD)" : isBankTransfer ? " (Bank Transfer)" : ""}
            </span>
          </span>

          <span className="text-lg lg:text-xl font-semibold tabular-nums shrink-0">
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-4 pt-1 lg:pt-2">
        <Link
          href={`/orders/${order.id}/tracking`}
          className="w-full min-h-11 lg:min-h-[48px] bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-xs lg:text-sm font-semibold"
        >
          <Truck size={20} className="hidden lg:block" />
          Track Order
        </Link>

        <Link
          href="/products"
          className="w-full min-h-11 lg:min-h-[48px] bg-white border border-slate-200 rounded-lg flex items-center justify-center text-xs lg:text-sm font-semibold hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}
