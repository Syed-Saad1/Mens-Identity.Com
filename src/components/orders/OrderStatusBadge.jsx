import { formatStatus } from "@/utils/order-display";

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-800",
  CONFIRMED: "bg-blue-50 text-blue-800",
  PROCESSING: "bg-blue-50 text-blue-800",
  SHIPPED: "bg-blue-50 text-blue-800",
  OUT_FOR_DELIVERY: "bg-blue-50 text-blue-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  RETURNED: "bg-amber-100 text-amber-800",

  PAID: "bg-green-100 text-green-800",
  UNDER_REVIEW: "bg-amber-50 text-amber-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-slate-100 text-slate-700",
};

export default function OrderStatusBadge({ status, label }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
        statusStyles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {label ?? formatStatus(status)}
    </span>
  );
}
