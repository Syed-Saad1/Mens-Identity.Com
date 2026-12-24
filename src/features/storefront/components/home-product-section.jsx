"use client";

import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";

import { usePublicProducts } from "../hooks/use-storefront";
import ProductCard from "./product-card";

export default function HomeProductSection({
  id,
  title,
  description,
  params = {},
  viewAllHref = "/products",
  featuredOnly = false,
  onAddToCart,
  addingProductId,
}) {
  const { data, isLoading, isError, refetch } = usePublicProducts({
    page: 1,
    limit: 4,
    ...params,
  });

  const products = (data?.products ?? [])
    .filter((product) => !featuredOnly || product.isFeatured === true)
    .slice(0, 4);

  const gridClass =
    "grid grid-cols-2 items-stretch gap-sm lg:grid-cols-4 lg:gap-lg";

  return (
    <section
      id={id}
      className="mx-auto w-full max-w-7xl scroll-mt-24 border-t border-slate-100 px-md py-8 sm:py-10 lg:px-xl lg:py-14"
    >
      <div className="mb-lg flex items-end justify-between gap-md sm:mb-xl">
        <div>
          <h2 className="font-headline text-xl font-bold tracking-tight text-on-surface lg:text-2xl">
            {title}
          </h2>

          {description && (
            <p className="mt-xs text-xs text-on-surface-variant sm:text-sm">
              {description}
            </p>
          )}
        </div>

        <Link
          href={viewAllHref}
          className="inline-flex min-h-10 shrink-0 items-center gap-xs rounded-lg px-2 font-label text-label-md text-primary transition-colors hover:bg-surface-container-low hover:text-accent"
        >
          View All
          <ChevronRight size={18} />
        </Link>
      </div>

      {isLoading ? (
        <div className={gridClass}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-lg border border-outline-variant bg-surface"
            >
              <div className="aspect-square bg-surface-container" />

              <div className="flex flex-col gap-sm p-md">
                <div className="h-4 w-3/4 rounded bg-surface-container" />
                <div className="h-4 w-1/2 rounded bg-surface-container" />
                <div className="mt-sm h-10 rounded bg-surface-container" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-md border border-outline-variant bg-surface p-xl text-center">
          <p className="text-body-md text-on-surface-variant">
            Unable to load products.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-md rounded bg-primary px-lg py-sm font-label text-label-md text-on-primary"
          >
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-md rounded-md border border-outline-variant bg-surface p-xl text-center">
          <PackageSearch size={32} className="text-on-surface-variant" />

          <p className="text-body-md text-on-surface-variant">
            No products available.
          </p>
        </div>
      ) : (
        <div className={gridClass}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              isAdding={addingProductId === product.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
