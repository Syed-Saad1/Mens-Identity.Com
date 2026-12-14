"use client";

import Link from "next/link";
import { ImageOff } from "lucide-react";

import { usePublicProducts } from "../hooks/use-storefront";

import { getProductCardData, formatPrice } from "../utils/storefront.utils";
import Image from "next/image";

export default function RelatedProducts({ product, onAddToCart, disabled }) {
  const { data, isLoading, isError } = usePublicProducts({
    limit: 5,
  });

  const products = (data?.products ?? [])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  if (isLoading || isError || products.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-sm lg:gap-lg lg:border-t lg:border-outline-variant lg:pt-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-sm text-on-surface lg:text-headline-md">
          Related Products
        </h2>

        <Link
          href="/products"
          className="hidden font-label text-label-lg text-on-surface hover:text-on-accent-container lg:inline"
        >
          View Catalog
        </Link>
      </div>

      <div className="grid grid-cols-2 items-stretch gap-sm lg:grid-cols-4 lg:gap-lg">
        {products.map((item, index) => {
          const {
            variant,
            price,
            originalPrice,
            image,
            discount,
            isOutOfStock,
          } = getProductCardData(item);

          return (
            <article
              key={item.id}
              className={`h-full flex-col justify-between overflow-hidden rounded-md border border-outline-variant bg-surface ${
                index >= 2 ? "hidden lg:flex" : "flex"
              }`}
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative block aspect-square overflow-hidden bg-surface-container-low"
              >
                {image ? (
                  <Image
                    height={300}
                    width={300}
                    src={image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ImageOff size={32} />
                  </div>
                )}

                {discount > 0 && (
                  <span className="absolute left-sm top-sm hidden rounded-sm bg-accent-container px-sm py-xs font-label text-label-sm text-on-accent-container lg:inline">
                    -{Math.min(discount, 99)}% OFF
                  </span>
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-xs p-sm lg:p-md">
                <p className="hidden text-label-sm text-on-surface-variant lg:block">
                  {item.category?.name}
                </p>

                <Link href={`/products/${item.slug}`}>
                  <h3 className="font-title text-label-lg text-on-surface lg:text-title-md">
                    {item.name}
                  </h3>
                </Link>

                <div className="mt-auto flex flex-wrap items-baseline gap-sm pt-xs">
                  <span className="font-title text-label-lg tabular-nums lg:text-title-md">
                    {price !== null ? formatPrice(price) : "Unavailable"}
                  </span>

                  {discount > 0 && (
                    <span className="hidden text-body-sm text-on-surface-variant line-through lg:inline">
                      {formatPrice(originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <footer className="hidden p-md pt-0 lg:block">
                <button
                  type="button"
                  disabled={disabled || isOutOfStock || !variant}
                  onClick={() => onAddToCart(item, variant)}
                  className="min-h-10 w-full rounded bg-primary font-label text-label-lg text-on-primary disabled:opacity-50"
                >
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </button>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
