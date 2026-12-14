import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProductPagination({
  pagination,
  onPageChange,
  isFetching,
}) {
  if (!pagination || pagination.totalPages === 0) {
    return null;
  }

  const { page, totalPages, hasPreviousPage, hasNextPage } = pagination;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));

  const end = Math.min(totalPages, start + 4);

  const pages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index,
  );

  const navigationClass =
    "inline-flex min-h-[36px] items-center gap-xs rounded border border-outline-variant bg-surface px-md py-sm font-label text-label-md text-on-surface hover:bg-surface-container-low disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:opacity-60";

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-md border-t border-outline-variant pt-lg"
    >
      <p className="text-body-sm text-on-surface-variant">
        Page {page} of {totalPages}
      </p>

      <div className="flex flex-wrap items-center gap-xs">
        <button
          type="button"
          disabled={!hasPreviousPage || isFetching}
          onClick={() => onPageChange(page - 1)}
          className={navigationClass}
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        {pages.map((number) => (
          <button
            type="button"
            key={number}
            disabled={isFetching}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded font-label text-label-md tabular-nums ${
              number === page
                ? "bg-primary text-on-primary"
                : "border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low"
            }`}
          >
            {number}
          </button>
        ))}

        <button
          type="button"
          disabled={!hasNextPage || isFetching}
          onClick={() => onPageChange(page + 1)}
          className={navigationClass}
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
