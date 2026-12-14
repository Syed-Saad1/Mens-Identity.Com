import Link from "next/link";
import { Trash2, ImageOff } from "lucide-react";

import { formatPrice } from "@/features/storefront/utils/storefront.utils";

import CartQuantitySelector from "./cart-quantity-selector";
import Image from "next/image";

export default function CartItem({ item, disabled, onUpdate, onRemove }) {
  const { product, variant, quantity } = item;

  const name = product?.name ?? "Unavailable product";

  const variantLabel =
    [variant?.color, variant?.size].filter(Boolean).join(" • ") ||
    variant?.name ||
    "Standard";

  const originalTotal = (variant?.price ?? 0) * quantity;

  const hasDiscount = item.isAvailable && originalTotal > item.totalPrice;

  const priceContent = (
    <>
      <span className="font-title text-label-lg text-on-surface tabular-nums lg:text-title-md">
        {item.isAvailable ? formatPrice(item.totalPrice) : "Unavailable"}
      </span>

      {hasDiscount && (
        <span className="text-body-sm text-on-surface-variant line-through tabular-nums">
          {formatPrice(originalTotal)}
        </span>
      )}
    </>
  );

  const quantitySelector = (
    <CartQuantitySelector
      item={item}
      disabled={disabled}
      onChange={(quantity) => onUpdate(item.id, quantity)}
    />
  );

  return (
    <article className="flex items-start gap-md rounded-md border border-outline-variant bg-surface p-md lg:items-center lg:gap-lg lg:p-lg">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded border border-outline-variant bg-surface-container-low lg:h-24 lg:w-24">
        {product?.image ? (
          <Image
            height={100}
            width={100}
            src={product.image}
            alt={name}
            className=" object-cover"
          />
        ) : (
          <ImageOff size={24} />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-xs">
        <div className="flex items-start justify-between gap-xs lg:gap-md">
          <div className="min-w-0">
            <h2 className="wrap-break-word font-title text-label-lg text-on-surface lg:text-title-md">
              {product?.slug ? (
                <Link href={`/products/${product.slug}`}>{name}</Link>
              ) : (
                name
              )}
            </h2>

            <p className="mt-xs text-body-sm text-on-surface-variant">
              <span className="hidden lg:inline">Variant: </span>

              {variantLabel}
            </p>

            <p className="mt-xs hidden break-all font-mono text-mono-sm text-on-surface-variant lg:block">
              SKU: {variant?.sku ?? "—"}
            </p>
          </div>

          {/* Desktop Price */}
          <div className="hidden shrink-0 flex-col text-right lg:flex">
            {priceContent}
          </div>

          {/* Mobile Remove */}
          <button
            type="button"
            aria-label={`Remove ${name}`}
            disabled={disabled}
            onClick={() => onRemove(item.id)}
            className="shrink-0 text-error disabled:opacity-40 lg:hidden"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Mobile Price and Quantity */}
        <div className="flex flex-wrap items-center justify-between gap-xs pt-xs lg:hidden">
          <div className="flex flex-wrap items-baseline gap-xs">
            {priceContent}
          </div>

          {quantitySelector}
        </div>

        {/* Desktop Quantity and Remove */}
        <div className="mt-xs hidden flex-wrap items-center justify-between gap-md border-t border-outline-variant pt-sm lg:flex">
          {quantitySelector}

          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(item.id)}
            className="inline-flex items-center gap-xs font-label text-label-md text-error hover:underline disabled:opacity-40"
          >
            <Trash2 size={18} />
            Remove
          </button>
        </div>

        {!item.isAvailable && (
          <p className="mt-xs text-body-sm text-error">
            {item.unavailableReason || "This item is currently unavailable."}
          </p>
        )}
      </div>
    </article>
  );
}
