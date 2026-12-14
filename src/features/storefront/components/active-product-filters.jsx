import { X } from "lucide-react";

export default function ActiveProductFilters({ filter }) {
  if (!filter.activeFilters.length) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-sm">
      <span className="text-body-sm text-on-surface-variant">
        Active filters:
      </span>

      {filter.activeFilters.map((item) => (
        <span
          key={item.id}
          className="inline-flex items-center gap-xs rounded border border-outline-variant bg-surface px-sm py-xs font-label text-label-sm text-on-surface"
        >
          <span>{item.label}</span>

          <button
            type="button"
            aria-label={`Remove ${item.label} filter`}
            onClick={() => filter.removeFilter(item)}
            className="text-on-surface-variant hover:text-on-surface"
          >
            <X size={14} />
          </button>
        </span>
      ))}
    </div>
  );
}
