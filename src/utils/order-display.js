export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

export const ORDER_PROGRESS = ORDER_STATUSES.slice(0, 6);

export function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

export function formatStatus(status) {
  if (!status) return "Unavailable";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatOrderDate(value, includeTime = false) {
  if (!value) return "Unavailable";

  return new Date(value).toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
    ...(includeTime && {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
}

export function formatPaymentMethod(method) {
  if (method === "COD") return "Cash on Delivery";
  if (method === "STRIPE") return "Credit / Debit Card (Stripe)";
  if (method === "BANK_TRANSFER") return "Bank Transfer";

  return "Unavailable";
}

export function getPaymentLabel(payment) {
  if (!payment) return "Unavailable";

  if (payment.status === "PAID") {
    if (payment.method === "COD") return "COD Collected";
    if (payment.method === "STRIPE") return "Paid";

    return "Approved";
  }

  return formatStatus(payment.status);
}

export function canPayOrder(order) {
  const payment = order?.payments?.[0];

  if (
    order?.status !== "PENDING" ||
    payment?.method !== "STRIPE" ||
    !["PENDING", "FAILED"].includes(payment?.status)
  ) {
    return false;
  }

  if (order.paymentExpiresAt) {
    const deadline = new Date(order.paymentExpiresAt).getTime();

    if (!Number.isFinite(deadline) || deadline <= Date.now()) {
      return false;
    }
  }

  return true;
}
