import Link from "next/link";

import {
  ChevronRight,
  Clock,
  PackageCheck,
  PackageX,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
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
export default function OrderConfirmationCard({
  order,
  user,
  isFetching = false,
  isSyncingPayment = false,
  pollingExpired = false,
  onRefresh,
}) {
  const payment = order.payments?.[0];

  const isCOD = payment?.method === "COD";
  const isStripe = payment?.method === "STRIPE";

  const isCancelled =
    order.status === "CANCELLED" || payment?.status === "CANCELLED";

  const isRefunded = payment?.status === "REFUNDED";

  const isVerifying = !isCancelled && isStripe && payment?.status === "PENDING";

  const isFailed = payment?.status === "FAILED";
  const isPaid = payment?.status === "PAID";

  const isSuccessful = !isCancelled && !isRefunded && (isPaid || isCOD);
  const isBankTransfer = payment?.method === "BANK_TRANSFER";

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = order.subtotal - order.discountAmount;

  let heading = "Order Received";
  let description = "Your order has been received.";
  let StatusIcon = Clock;
  let iconClass = "bg-amber-100 text-amber-900";

  if (isCancelled) {
    heading = "Order Cancelled";
    description = "This order has been cancelled.";
    StatusIcon = XCircle;
    iconClass = "bg-red-100 text-red-700";
  } else if (isRefunded) {
    heading = "Payment Refunded";
    description = "Your payment has been refunded.";
  } else if (isSuccessful) {
    heading = "Thank you for shopping";

    description = isStripe
      ? "Your payment has been verified successfully."
      : isPaid
        ? "Your payment has been received."
        : "Your order has been received. Please pay in cash upon delivery.";

    StatusIcon = PackageCheck;
    iconClass = "text-success";
  } else if (isVerifying) {
    heading = pollingExpired
      ? "Payment Confirmation Pending"
      : "Verifying Your Payment";

    description = pollingExpired
      ? "Your payment has not been confirmed yet. Refresh the status or check your order details."
      : "We are waiting for payment confirmation from Stripe. Please do not pay again.";
  } else if (isFailed) {
    heading = "Failed Order";
    description =
      "Oops! There was a problem processing your order. Please review the details and try again.";

    StatusIcon = PackageX;
    iconClass = "text-error";
  } else if (isBankTransfer) {
    description =
      "Check your order details for the current bank transfer payment status.";
  }
  const paymentDescription = isPaid
    ? "Payment Received"
    : payment?.status === "REFUNDED"
      ? "Payment Refunded"
      : payment?.status === "CANCELLED"
        ? "Payment Cancelled"
        : payment?.status === "FAILED"
          ? "Payment Failed"
          : payment?.status === "UNDER_REVIEW"
            ? "Under Review"
            : payment?.status === "PENDING"
              ? isCOD
                ? "Pay on Delivery"
                : isStripe
                  ? "Awaiting Verification"
                  : "Awaiting Payment"
              : null;
  const totalLabel = isRefunded
    ? "Order Total"
    : isCancelled
      ? "Order Total"
      : isPaid
        ? "Total Paid"
        : ["PENDING", "UNDER_REVIEW"].includes(payment?.status)
          ? "Total Payable"
          : "Order Total";
  return (
    <section className="w-full bg-white">
      <div
        className={`w-full ${isSuccessful ? "bg-success-container" : isFailed || isCancelled ? "bg-error-container" : "bg-surface-container-low"}`}
      >
        <div className="mx-auto flex min-h-26 max-w-content flex-col justify-center gap-2 px-5 py-6 sm:px-8">
          <h1 className="text-xl font-bold text-on-background sm:text-2xl">
            {isSuccessful ? "Successful Order" : heading}
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-sm"
          >
            <Link
              className="font-medium text-text-muted hover:text-foreground"
              href="/"
            >
              Home
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 text-text-subtle"
            />
            <span
              aria-current="page"
              className="font-medium text-on-background"
            >
              {isSuccessful ? "Successful Order" : heading}
            </span>
          </nav>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-content flex-col items-center px-5 pb-12 pt-12 text-center sm:px-8 sm:pb-16 sm:pt-16">
        <div
          className={`flex h-32 w-36 items-center justify-center ${iconClass}`}
        >
          <StatusIcon
            aria-hidden="true"
            className="h-20 w-20"
            strokeWidth={1.35}
          />
        </div>

        <div
          className="mt-4 flex max-w-xl flex-col items-center gap-2"
          aria-live="polite"
        >
          <span className="font-mono text-xs text-text-muted tabular-nums">
            Order #{order.orderNumber}
          </span>
          <h2 className="text-2xl font-bold text-on-background sm:text-3xl">
            {isSuccessful
              ? "Thank you for shopping"
              : isFailed
                ? "Oops! There was an issue"
                : heading}
          </h2>
          <p className="text-sm leading-6 text-text-muted">{description}</p>
        </div>

        {isVerifying && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching || isSyncingPayment}
            className="mt-4 flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-primary disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching || isSyncingPayment ? "animate-spin" : ""}
            />
            {isFetching || isSyncingPayment
              ? "Checking Payment..."
              : "Refresh Payment Status"}
          </button>
        )}

        <div className="mt-6 flex w-full justify-center max-w-2xl flex-col gap-3 text-left sm:mt-8 sm:flex-row">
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

        <div className="mt-4 w-full max-w-2xl rounded-lg border border-outline-variant bg-white p-4 text-left sm:p-5">
          <h3 className="mb-3 border-b border-divider pb-2 text-sm font-semibold text-on-background">
            Order Summary
          </h3>
          <div className="flex flex-col gap-2">
            <SummaryRow
              label={`Subtotal (${itemCount} items)`}
              amount={subtotal}
            />
            <SummaryRow label="Flat Shipping" amount={order.shippingAmount} />
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-divider pt-3">
              <span className="text-sm font-semibold sm:text-base">
                {totalLabel}
                {isCOD
                  ? " (COD)"
                  : isStripe
                    ? " (Stripe)"
                    : isBankTransfer
                      ? " (Bank Transfer)"
                      : ""}
              </span>
              <span className="shrink-0 text-lg font-semibold tabular-nums sm:text-xl">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={
              isSuccessful
                ? `/orders/${order.id}/tracking`
                : `/orders/${order.id}`
            }
            className="flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:opacity-90"
          >
            {isSuccessful && <Truck size={18} />}
            {isSuccessful
              ? "Track Order"
              : isFailed
                ? "Review payment"
                : "View Order Details"}
          </Link>
          <Link
            href="/orders"
            className="flex min-h-11 items-center justify-center rounded-sm border border-outline-variant bg-white px-6 text-sm font-medium text-foreground hover:bg-surface-container-low"
          >
            Go to my account
          </Link>
        </div>
        <Link
          href="/products"
          className="mt-5 text-sm font-medium text-text-muted underline underline-offset-4 hover:text-foreground"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}
