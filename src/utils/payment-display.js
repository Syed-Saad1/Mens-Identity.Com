export function formatPaymentAmount(amount, currency = "PKR") {
  if (amount == null) return "—";

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: currency || "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPaymentDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(date);
}

export function formatPaymentMethod(method) {
  const methods = {
    COD: "Cash on Delivery",
    STRIPE: "Credit / Debit Card (Stripe)",
    BANK_TRANSFER: "Bank Transfer",
  };

  return methods[method] ?? "Unavailable";
}

export function formatPaymentStatus(status) {
  if (!status) return "Unavailable";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
