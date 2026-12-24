import Link from "next/link";

import { ChevronRight } from "lucide-react";

import { PRODUCT_SORT_OPTIONS } from "@/constants/storefront.constants";

export default function ProductListingHeader({
  pagination,
  filter,
  isFetching,
}) {
  const total = pagination?.total ?? 0;

  const page = pagination?.page ?? 1;

  const limit = pagination?.limit ?? 6;

  const start = total > 0 ? Math.min((page - 1) * limit + 1, total) : 0;

  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-md border-b border-outline-variant pb-lg">
      {                }
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-xs text-body-sm text-on-surface-variant"
      >
        <Link href="/" className="hover:text-on-surface">
          Home
        </Link>

        <ChevronRight size={16} />

        <span className="font-label text-label-md text-on-surface">
          All Products
        </span>
      </nav>

      {                            }
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
            All Products
          </h1>

          <p
            aria-live="polite"
            className="mt-xs text-body-md text-on-surface-variant"
          >
            {isFetching ? (
              "Updating products..."
            ) : (
              <>
                Showing{" "}
                <span className="font-label text-on-surface tabular-nums">
                  {start}–{end}
                </span>{" "}
                of{" "}
                <span className="font-label text-on-surface tabular-nums">
                  {total}
                </span>{" "}
                verified imports
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-md">
          <label
            htmlFor="sort-select"
            className="shrink-0 font-label text-label-md text-on-surface-variant"
          >
            Sort by
          </label>

          <select
            id="sort-select"
            value={filter.filters.sort}
            onChange={(event) => filter.changeSort(event.target.value)}
            className="min-h-10 rounded-lg border border-outline-variant bg-surface py-xs pl-md pr-xl font-label text-label-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {PRODUCT_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
