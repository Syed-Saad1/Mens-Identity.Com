import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PRODUCT_SORT_OPTIONS } from "@/constants/storefront.constants";

export default function ProductListingHeader() {
  return (
    <div className="w-full bg-surface-container-low">
      <nav
        aria-label="Breadcrumb"
        className="content-frame flex min-h-12 items-center gap-2 py-2 text-sm text-on-surface-variant"
      >
        <Link href="/" className="hover:text-on-surface hover:underline">
          Home
        </Link>
        <ChevronRight size={16} aria-hidden="true" />
        <span aria-current="page" className="font-medium text-on-surface">
          All products
        </span>
      </nav>
    </div>
  );
}

export function ProductResultsHeader({ pagination, filter, isFetching }) {
  const total = pagination?.total ?? 0;
  const page = pagination?.page ?? 1;
  const limit = pagination?.limit ?? 6;
  const start = total > 0 ? Math.min((page - 1) * limit + 1, total) : 0;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p
        aria-live="polite"
        className="text-sm text-on-surface-variant tabular-nums"
      >
        {isFetching
          ? "Updating products…"
          : `Showing ${start}–${end} of ${total} results`}
      </p>
      <div className="flex items-center gap-2">
        <select
          id="sort-select"
          value={filter.filters.sort}
          onChange={(event) => filter.changeSort(event.target.value)}
          className="min-h-11 max-w-full rounded-md border border-outline-variant bg-surface pl-1 pr-2 text-sm text-on-surface"
        >
          {PRODUCT_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
