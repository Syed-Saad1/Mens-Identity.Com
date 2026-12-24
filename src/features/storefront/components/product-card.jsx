import Link from "next/link";

import { ShoppingCart, ImageOff } from "lucide-react";

import { getProductCardData } from "../utils/storefront.utils";
import Image from "next/image";

function formatPKR(price) {
  return `Rs. ${Number(price).toLocaleString("en-PK")}`;
}

export default function ProductCard({
  product,
  onAddToCart,
  isAdding = false,
}) {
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
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_30px_-20px_rgba(16,27,45,0.35)]">
      {                                    }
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
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025] ${
              isOutOfStock ? "opacity-75" : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-on-surface-variant">
            <ImageOff size={40} />
          </div>
        )}

        <span
          className={`absolute left-sm top-sm rounded-sm px-sm py-xs font-label text-label-sm ${badge.className}`}
        >
          {badge.label}
        </span>
      </Link>

      {                         }
      <div className="flex flex-1 flex-col gap-sm p-md">
        <header>
          <p className="text-label-sm text-on-surface-variant">
            {product.category?.name}

            {variantCount > 1
              ? ` • ${variantCount} Variants`
              : variant?.size
                ? ` • ${variant.size}`
                : ""}
          </p>

          <h3 className="mt-xs font-title text-title-md text-on-surface">
            <Link href={href}>{product.name}</Link>
          </h3>
        </header>

        {         }
        <p className="font-mono text-mono-sm text-on-surface-variant">
          SKU: {sku}
        </p>

        {           }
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

      {                    }
      <footer className="p-md pt-0">
        {isOutOfStock || !variant ? (
          <button
            type="button"
            disabled
            className="inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center gap-sm rounded border border-outline-variant bg-surface-container-low px-md py-sm font-label text-label-lg text-on-surface"
          >
            Out of Stock
          </button>
        ) : onAddToCart ? (
          <button
            type="button"
            disabled={isAdding}
            onClick={() => onAddToCart(product, variant)}
            className="inline-flex min-h-10 w-full items-center justify-center gap-sm rounded bg-primary px-md py-sm font-label text-label-lg text-on-primary transition-colors hover:bg-on-surface disabled:opacity-60"
          >
            <ShoppingCart size={18} />

            {isAdding ? "Adding..." : "Add to Cart"}
          </button>
        ) : (
          <Link
            href={href}
            className="inline-flex min-h-10 w-full items-center justify-center gap-sm rounded bg-primary px-md py-sm font-label text-label-lg text-on-primary transition-colors hover:bg-on-surface"
          >
            View Product
          </Link>
        )}
      </footer>
    </article>
  );
}
