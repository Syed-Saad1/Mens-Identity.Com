const STATUS_CONFIG = {
  ACTIVE: {
    label: "Active",
    className: "bg-success-container text-on-success-container",
  },

  SUSPENDED: {
    label: "Suspended",
    className: "bg-warning-container text-on-warning-container",
  },

  DEACTIVATED: {
    label: "Deactivated",
    className: "bg-error-container text-on-error-container",
  },
};

export default function CustomerStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] ?? {
    label: "Unknown",
    className: "bg-background text-on-surface-variant",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap
        px-sm py-xs rounded-sm
        font-label text-label-sm
        ${config.className}`}
    >
      {config.label}
    </span>
  );
}
