import { X } from "lucide-react";

export default function ActiveProductFilters({ filter }) {
  if (!filter.activeFilters.length) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium text-on-surface">
        Applied filters:
      </span>

      {filter.activeFilters.map((item) => (
        <span
          key={item.id}
          className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-surface pl-3 text-sm text-on-surface"
        >
          <span>{item.label}</span>

          <button
            type="button"
            aria-label={`Remove ${item.label} filter`}
            onClick={() => filter.removeFilter(item)}
            className="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface"
          >
            <X size={14} />
          </button>
        </span>
      ))}
    </div>
  );
}
