"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { usePublicProducts } from "../hooks/use-storefront";
import { getProductCardData } from "../utils/storefront.utils";
import ProductCard from "./product-card";

export default function RelatedProducts({ product, onAddToCart, disabled }) {
  const { data, isLoading, isPlaceholderData, isError, refetch } =
    usePublicProducts({ limit: 5 });

  const products = (data?.products ?? [])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  const loading = isLoading || isPlaceholderData;

  if (!loading && !isError && products.length === 0) return null;

  return (
    <section
      aria-labelledby="related-products-title"
      className="flex min-w-0 flex-col py-8 lg:py-12"
    >
      <header className="px-2">
        <h2
          id="related-products-title"
          className="font-headline text-2xl font-bold leading-8 text-on-surface"
        >
          You might also like
        </h2>
        <p className="mt-1 text-xs font-medium uppercase leading-6 tracking-wide text-text-muted">
          Similar products
        </p>
      </header>

      {loading ? (
        <div
          role="status"
          className="mt-6 grid grid-cols-2 gap-x-3 lg:mt-10 lg:grid-cols-4 lg:gap-x-6"
        >
          <span className="sr-only">Loading similar products</span>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} aria-hidden="true" className="px-2 py-4">
              <div className="aspect-31/39 animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
              <div className="mt-6 h-4 w-3/4 animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
              <div className="mt-4 h-5 w-2/3 animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="mt-6 flex flex-wrap items-center gap-3 px-2 text-sm text-on-surface-variant">
          <p>Similar products could not be loaded.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-sm font-medium text-primary underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 items-start gap-x-3 gap-y-4 sm:gap-x-4 lg:mt-10 lg:grid-cols-4 lg:gap-x-6">
            {products.map((item) => {
              const { variant, isOutOfStock } = getProductCardData(item);

              return (
                <div key={item.id} className="group relative min-w-0">
                  <ProductCard product={item} appearance="best-selling" />
                  {onAddToCart && !isOutOfStock && variant && (
                    <button
                      type="button"
                      aria-label={"Add " + item.name + " to cart"}
                      title="Add to cart"
                      disabled={disabled}
                      onClick={() => onAddToCart(item, variant)}
                      className="absolute right-4 top-6 inline-flex size-11 items-center justify-center rounded-full border border-outline-variant bg-surface text-primary shadow-sm transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
                    >
                      <ShoppingCart size={18} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
