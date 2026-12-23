"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import {
  usePublicCategories,
  usePublicProducts,
} from "../hooks/use-storefront";

import { useProductFilters } from "../hooks/use-product-filters";

import { PRODUCT_PAGE_SIZE } from "@/constants/storefront.constants";

import ProductListingHeader from "../components/product-listing-header";

import ProductFilters from "../components/product-filters";

import ActiveProductFilters from "../components/active-product-filters";

import ProductGrid from "../components/product-grid";

import ProductPagination from "../components/product-pagination";

import ProductSkeleton from "../components/product-skeleton";

export default function ProductListingScreen({ initialFilters }) {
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
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-lg px-md py-xl lg:px-xl">
      <ProductListingHeader
        pagination={pagination}
        filter={filter}
        isFetching={productsQuery.isFetching}
      />

      <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-12">
        <div className="lg:col-span-3">
          <ProductFilters
            categories={categories}
            filter={filter}
            isLoading={categoriesQuery.isLoading}
            isError={categoriesQuery.isError}
            onRetry={() => categoriesQuery.refetch()}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-lg lg:col-span-9">
          <ActiveProductFilters filter={filter} />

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
    </main>
  );
}
