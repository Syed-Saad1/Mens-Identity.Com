const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-warning-container text-on-warning-container",
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-primary-container text-on-primary-container",
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-accent-container text-on-accent-container",
  },
  SHIPPED: {
    label: "Shipped",
    className: "bg-primary-container text-on-primary-container",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    className: "bg-accent-container text-on-accent-container",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-success-container text-on-success-container",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-error-container text-on-error-container",
  },
  RETURNED: {
    label: "Returned",
    className: "bg-surface-container text-on-surface-variant",
  },
};

export default function OrderStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] ?? {
    label: "Unknown",
    className: "bg-surface-container text-on-surface-variant",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap px-sm py-xs
        rounded-sm font-label text-label-sm ${config.className}`}
    >
      {config.label}
    </span>
  );
}
