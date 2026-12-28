"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { AlertCircle, RefreshCw } from "lucide-react";

import {
  usePublicCategories,
  usePublicProducts,
} from "../hooks/use-storefront";

import { useProductFilters } from "../hooks/use-product-filters";

import { PRODUCT_PAGE_SIZE } from "@/constants/storefront.constants";

import ProductListingHeader, {
  ProductResultsHeader,
} from "../components/product-listing-header";

import ProductFilters from "../components/product-filters";

import ActiveProductFilters from "../components/active-product-filters";

import ProductGrid from "../components/product-grid";

import ProductPagination from "../components/product-pagination";

import ProductSkeleton from "../components/product-skeleton";

export default function ProductListingScreen({ initialFilters }) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const categoriesQuery = usePublicCategories();

  const categories = categoriesQuery.data ?? [];

  const filter = useProductFilters(categories, initialFilters);
  const productsQuery = usePublicProducts(filter.queryParams);

  const products = productsQuery.data?.products ?? [];

  const pagination = productsQuery.data?.pagination;

  function handlePageChange(page) {
    filter.changePage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <main className="flex w-full flex-1 flex-col bg-surface">
      <ProductListingHeader />
      <h1 className="sr-only">All products</h1>

      <div className="content-frame flex flex-col gap-6 py-8 lg:py-10">
        <button
          type="button"
          aria-expanded={mobileFiltersOpen}
          aria-controls="product-filters"
          onClick={() => setMobileFiltersOpen((open) => !open)}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-outline bg-accent px-4 text-sm font-semibold text-primary lg:hidden"
        >
          {mobileFiltersOpen ? (
            <X size={17} />
          ) : (
            <SlidersHorizontal size={17} />
          )}
          {mobileFiltersOpen ? "Close filters" : "Filters"}
        </button>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div
            id="product-filters"
            className={`${mobileFiltersOpen ? "block" : "hidden"} lg:block`}
          >
            <ProductFilters
              categories={categories}
              filter={filter}
              isLoading={categoriesQuery.isLoading}
              isError={categoriesQuery.isError}
              onRetry={() => categoriesQuery.refetch()}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <ActiveProductFilters filter={filter} />
            <ProductResultsHeader
              pagination={pagination}
              filter={filter}
              isFetching={productsQuery.isFetching}
            />

            {productsQuery.isLoading ? (
              <ProductSkeleton count={PRODUCT_PAGE_SIZE} />
            ) : productsQuery.isError ? (
              <div className="flex min-h-80 flex-col items-center justify-center gap-md rounded-md border border-outline-variant bg-surface p-xl text-center">
                <AlertCircle size={40} className="text-red-700" />

                <h3 className="font-title text-title-md text-on-surface">
                  Unable to load products
                </h3>

                <p className="text-body-md text-on-surface-variant">
                  Please try again.
                </p>

                <button
                  type="button"
                  onClick={() => productsQuery.refetch()}
                  className="inline-flex items-center gap-sm rounded bg-primary px-lg py-sm font-label text-label-md text-on-primary"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <div
                  aria-busy={productsQuery.isFetching}
                  className={
                    productsQuery.isPlaceholderData
                      ? "pointer-events-none opacity-60"
                      : ""
                  }
                  inert={productsQuery.isPlaceholderData ? true : undefined}
                >
                  <ProductGrid
                    products={products}
                    onReset={filter.resetFilters}
                  />
                </div>

                <ProductPagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  isFetching={productsQuery.isFetching}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
