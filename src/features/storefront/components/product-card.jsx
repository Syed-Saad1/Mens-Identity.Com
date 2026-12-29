import Link from "next/link";

import { ShoppingCart, ImageOff } from "lucide-react";

import { getProductCardData } from "../utils/storefront.utils";
import Image from "next/image";
import WishlistButton from "@/features/wishlist/components/wishlist-button";

function formatPKR(price) {
  return `Rs. ${Number(price).toLocaleString("en-PK")}`;
}

function CompactProductCard({ product, listing = false }) {
  const href = `/products/${product.slug}`;
  const productCardData = getProductCardData(product);
  const catalogCard = listing || product.price == null ? productCardData : null;
  const image = listing
    ? catalogCard.image
    : (product.image ?? catalogCard?.image);
  const price = listing
    ? catalogCard.price
    : (product.price ?? catalogCard?.price);
  const originalPrice = listing
    ? catalogCard.originalPrice
    : (product.originalPrice ?? catalogCard?.originalPrice);
  const stock = listing
    ? catalogCard.stock
    : (product.stock ?? catalogCard?.stock ?? 0);
  const discount = listing
    ? catalogCard.discount
    : (product.discountPercentage ?? catalogCard?.discount ?? 0);
  const hasDiscount = discount > 0 && originalPrice > price;

  return (
    <article className="flex min-w-0 flex-col rounded-sm  px-2 py-4">
      <div className="relative">
        <Link
          href={href}
          className="block aspect-31/39 overflow-hidden rounded-sm bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {image ? (
            <Image
              src={image}
              width={400}
              height={520}
              alt={product.name}
              loading="lazy"
              sizes="(max-width: 379px) 100vw, (max-width: 1023px) 50vw, 25vw"
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-on-surface-variant">
              <ImageOff size={40} aria-hidden="true" />
              <span className="sr-only">Image unavailable</span>
            </span>
          )}
        </Link>
        <WishlistButton
          product={product}
          variant={productCardData.variant}
          className="absolute right-2 top-2"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-3 pt-6">
        <h3 className="min-w-0 text-sm font-medium leading-6 text-primary">
          <Link
            href={href}
            className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {product.name}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="shrink-0 rounded-full border border-outline-variant px-4 py-0.5 text-xs font-medium leading-6 text-primary">
            {stock > 0 ? "In stock" : "Out of stock"}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="whitespace-nowrap text-sm leading-6 text-on-surface-variant tabular-nums">
              {price == null ? "Price unavailable" : formatPKR(price)}
            </span>
            {hasDiscount && (
              <span className="whitespace-nowrap text-xs leading-5 text-text-muted line-through tabular-nums">
                {formatPKR(originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProductCard({
  product,
  onAddToCart,
  isAdding = false,
  appearance = "default",
}) {
  if (appearance === "best-selling" || appearance === "listing") {
    return (
      <CompactProductCard
        product={product}
        listing={appearance === "listing"}
      />
    );
  }

  const {
    variant,
    sku,
    price,
    originalPrice,
    image,
    stock,
    discount,
    isOutOfStock,
    isLowStock,
  } = getProductCardData(product);

  const href = `/products/${product.slug}`;

  const variantCount = product.variants?.length ?? 0;

  let badge;

  if (isOutOfStock) {
    badge = {
      label: "Out of Stock",
      className: "bg-surface-container text-on-surface",
    };
  } else if (discount > 0) {
    badge = {
      label: `-${discount}% OFF`,
      className: "bg-accent-container text-on-accent-container",
    };
  } else if (isLowStock) {
    badge = {
      label: `Low Stock (${stock})`,
      className: "bg-warning-container text-on-warning-container",
    };
  } else {
    badge = {
      label: "In Stock",
      className: "bg-success-container text-on-success-container",
    };
  }

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden border-b border-outline-variant bg-white transition-colors duration-200 hover:border-primary">
      {}
      <div className="relative">
        <Link
          href={href}
          className="relative block aspect-square overflow-hidden bg-surface-container-low"
        >
          {image ? (
            <Image
              src={image}
              height={400}
              width={400}
              alt={product.name}
              loading="lazy"
              sizes="(max-width: 379px) 100vw, (max-width: 1023px) 50vw, 25vw"
              className={`h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.025] ${
                isOutOfStock ? "opacity-75" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-on-surface-variant">
              <ImageOff size={40} />
            </div>
          )}

          <span
            className={`absolute left-2 top-2 rounded-sm px-2 py-1 font-label text-label-sm ${badge.className}`}
          >
            {badge.label}
          </span>
        </Link>
        <WishlistButton
          product={product}
          variant={variant}
          className="absolute right-2 top-2"
        />
      </div>

      {}
      <div className="flex flex-1 flex-col gap-sm px-1 pb-sm pt-md">
        <header className="min-h-[70px]">
          <p className="text-label-sm text-on-surface-variant">
            {product.category?.name}

            {variantCount > 1
              ? ` • ${variantCount} Variants`
              : variant?.size
                ? ` • ${variant.size}`
                : ""}
          </p>

          <h3 className="mt-xs line-clamp-2 font-title text-title-md text-on-surface">
            <Link href={href}>{product.name}</Link>
          </h3>
        </header>

        {}
        <p className="break-all font-mono text-mono-sm text-on-surface-variant">
          SKU: {sku}
        </p>

        {}
        <div className="mt-auto flex flex-wrap items-baseline gap-sm pt-xs">
          <span className="font-title text-title-md text-on-surface tabular-nums">
            {price !== null ? formatPKR(price) : "Price unavailable"}
          </span>

          {discount > 0 && (
            <span className="text-body-sm text-on-surface-variant line-through tabular-nums">
              {formatPKR(originalPrice)}
            </span>
          )}
        </div>
      </div>

      {}
      <footer className="px-1 pb-md pt-xs">
        {isOutOfStock || !variant ? (
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-sm rounded-lg border border-outline-variant bg-surface-container-low px-md py-sm font-label text-label-lg text-on-surface-variant"
          >
            Out of Stock
          </button>
        ) : onAddToCart ? (
          <button
            type="button"
            disabled={isAdding}
            onClick={() => onAddToCart(product, variant)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-sm rounded-lg bg-primary px-md py-sm font-label text-label-lg text-on-primary transition-colors hover:bg-accent disabled:opacity-60"
          >
            <ShoppingCart size={18} />

            {isAdding ? "Adding..." : "Add to Cart"}
          </button>
        ) : (
          <Link
            href={href}
            className="inline-flex min-h-11 w-full items-center justify-center gap-sm rounded-lg bg-primary px-md py-sm font-label text-label-lg text-on-primary transition-colors hover:bg-accent"
          >
            View Product
          </Link>
        )}
      </footer>
    </article>
  );
}
