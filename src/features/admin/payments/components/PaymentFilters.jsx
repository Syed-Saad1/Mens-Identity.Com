"use client";

const FILTERS = [
  {
    label: "All Payments",
    method: "",
    status: "",
  },
  {
    label: "Stripe Pending",
    method: "STRIPE",
    status: "PENDING",
  },
  {
    label: "COD Pending Collection",
    method: "COD",
    status: "PENDING",
  },
  {
    label: "Paid / Collected",
    method: "",
    status: "PAID",
  },
  {
    label: "Failed",
    method: "",
    status: "FAILED",
  },
  {
    label: "Cancelled",
    method: "",
    status: "CANCELLED",
  },
  {
    label: "Refunded",
    method: "",
    status: "REFUNDED",
  },
  {
    label: "Bank Transfer",
    method: "BANK_TRANSFER",
    status: "",
  },
];

export default function PaymentFilters({ method, status, onChange }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {FILTERS.map((filter) => {
        const isActive = method === filter.method && status === filter.status;

        return (
          <button
            key={filter.label}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(filter)}
            className={`min-h-10 shrink-0 rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${
              isActive
                ? "border-primary bg-primary text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
