"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function OrderPagination({
  pagination,
  onPageChange,
  isFetching = false,
  itemLabel = "orders",
}) {
  if (!pagination) return null;

  const { page, limit, total, totalPages } = pagination;

  const start = total === 0 || page > totalPages ? 0 : (page - 1) * limit + 1;

  const end = start === 0 ? 0 : Math.min(page * limit, total);

  const buttonClassName = `
    inline-flex items-center justify-center gap-xs
    min-h-[36px] px-sm border border-outline-variant
    rounded font-label text-label-sm text-on-surface
    hover:bg-background disabled:opacity-50
    disabled:cursor-not-allowed
  `;

  return (
    <div
      className="flex flex-wrap items-center
        justify-between gap-md px-md py-md
        border-t border-outline-variant"
    >
      <p className="text-body-sm text-on-surface-variant">
        Showing {start}–{end} of {total} {itemLabel}
      </p>

      <div className="flex items-center gap-sm">
        <button
          type="button"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(page - 1)}
          className={buttonClassName}
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        <span
          className="font-label text-label-sm
            text-on-surface-variant"
        >
          {totalPages === 0 ? 0 : page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
          className={buttonClassName}
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
