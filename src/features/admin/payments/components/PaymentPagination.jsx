"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PaymentPagination({
  pagination,
  onPageChange,
  isFetching,
}) {
  if (!pagination || !pagination.total) return null;

  const { page, limit, total, totalPages } = pagination;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs text-slate-500">
        Showing {start}–{end} of {total} payments
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(page - 1)}
          className="rounded-md border border-slate-200 p-2 disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>

        <span className="px-2 text-xs font-medium">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
          className="rounded-md border border-slate-200 p-2 disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
