"use client";

import Link from "next/link";

import { useBestSellers } from "../hooks/use-storefront";
import ProductCard from "./product-card";

const gridClass =
  "grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 lg:grid-cols-4 lg:gap-4";

export default function HomeBestSelling() {
  const { data: products = [], isPending, isError, refetch } = useBestSellers();

  return (
    <section
      id="best-selling"
      aria-labelledby="best-selling-title"
      className="scroll-mt-24 bg-surface"
    >
      <div className="content-frame pb-16 pt-6 sm:pb-20 sm:pt-2">
        <header className="text-center">
          <Link
            href="/products"
            className="inline-block rounded-sm text-xs font-medium uppercase leading-6 tracking-wider text-text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Shop Now
          </Link>
          <h2
            id="best-selling-title"
            className="mt-2 font-headline text-2xl font-bold leading-8 text-primary"
          >
            Best Selling
          </h2>
        </header>

        <div className="mt-10 sm:mt-14 lg:mt-20">
          {isPending ? (
            <div role="status" className={gridClass}>
              <span className="sr-only">Loading best-selling products</span>
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} aria-hidden="true" className="px-2 py-4">
                  <div className="aspect-[31/39] animate-pulse rounded-sm bg-surface-container-low" />
                  <div className="mt-6 h-5 w-4/5 animate-pulse rounded-sm bg-surface-container" />
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-8 w-20 animate-pulse rounded-full bg-surface-container-low" />
                    <div className="h-5 w-16 animate-pulse rounded-sm bg-surface-container" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="border border-outline-variant px-6 py-12 text-center"
            >
              <p className="text-body-md text-on-surface-variant">
                Best-selling products couldn’t be loaded.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 min-h-11 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="border border-outline-variant px-6 py-12 text-center">
              <p className="text-body-md text-on-surface-variant">
                No best-selling products are available this month.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-flex min-h-11 items-center rounded-sm px-2 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                Browse all clothing
              </Link>
            </div>
          ) : (
            <div className={gridClass}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  appearance="best-selling"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
