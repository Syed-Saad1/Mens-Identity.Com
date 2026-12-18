"use client";

const ORDER_STATUSES = [
  ["PENDING", "Pending"],
  ["CONFIRMED", "Confirmed"],
  ["PROCESSING", "Processing"],
  ["SHIPPED", "Shipped"],
  ["OUT_FOR_DELIVERY", "Out for Delivery"],
  ["DELIVERED", "Delivered"],
  ["CANCELLED", "Cancelled"],
  ["RETURNED", "Returned"],
];

const PAYMENT_STATUSES = [
  ["PENDING", "Pending"],
  ["UNDER_REVIEW", "Under Review"],
  ["PAID", "Paid"],
  ["FAILED", "Failed"],
  ["CANCELLED", "Cancelled"],
  ["REFUNDED", "Refunded"],
];

const selectClassName = `
  min-h-[40px] w-full sm:w-auto px-md
  bg-background text-on-surface
  border border-outline-variant rounded
  font-label text-label-sm
  focus:outline-none focus:ring-2 focus:ring-primary/20
`;

export default function OrderFilters({
  search,
  status,
  paymentStatus,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
}) {
  return (
    <div
      className="bg-surface border border-outline-variant
        rounded-lg p-md flex flex-wrap items-center gap-md"
    >
      <input
        type="search"
        value={search}
        maxLength={100}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by Order # or Customer..."
        aria-label="Search orders"
        className="flex-1 min-w-0 sm:min-w-55
          min-h-10 px-md bg-background
          text-on-surface border border-outline-variant
          rounded text-body-sm
          focus:outline-none focus:ring-2 focus:ring-primary/20"
      />

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        aria-label="Filter order status"
        className={selectClassName}
      >
        <option value="">All Order Statuses</option>

        {ORDER_STATUSES.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        value={paymentStatus}
        onChange={(event) => onPaymentStatusChange(event.target.value)}
        aria-label="Filter payment status"
        className={selectClassName}
      >
        <option value="">All Payment Statuses</option>

        {PAYMENT_STATUSES.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
