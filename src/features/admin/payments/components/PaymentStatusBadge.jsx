const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    className: "bg-blue-100 text-blue-800",
  },
  PAID: {
    label: "Paid",
    className: "bg-green-100 text-green-800",
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-100 text-red-800",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600",
  },
  REFUNDED: {
    label: "Refunded",
    className: "bg-purple-100 text-purple-800",
  },
};

export default function PaymentStatusBadge({ status, method }) {
  const config = STATUS_CONFIG[status] ?? {
    label: status ? String(status).replaceAll("_", " ") : "Status unavailable",
    className: "bg-slate-100 text-slate-600",
  };

  const label =
    method === "COD" && status === "PENDING"
      ? "COD Pending"
      : method === "COD" && status === "PAID"
        ? "COD Collected"
        : config.label;

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-sm px-2 py-1 text-xs font-semibold ${config.className}`}
    >
      {label}
    </span>
  );
}
