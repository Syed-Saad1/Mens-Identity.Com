"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProductPagination({
  pagination,
  onPageChange,
  isFetching,
}) {
  if (!pagination) return null;

  const { page, limit, total, totalPages, hasNextPage, hasPreviousPage } =
    pagination;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  const buttonClass =
    "flex items-center gap-1 rounded-lg border " +
    "border-slate-200 px-3 py-2 text-sm " +
    "hover:bg-slate-50 disabled:opacity-40 " +
    "disabled:cursor-not-allowed";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
      <p className="text-sm text-slate-500">
        Showing {start}–{end} of {total} products
      </p>

      <div className="flex items-center gap-3">
        <button
          disabled={!hasPreviousPage || isFetching}
          onClick={() => onPageChange(page - 1)}
          className={buttonClass}
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        <span className="text-sm text-slate-600">
          Page {totalPages === 0 ? 0 : page} of {totalPages}
        </span>

        <button
          disabled={!hasNextPage || isFetching}
          onClick={() => onPageChange(page + 1)}
          className={buttonClass}
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
