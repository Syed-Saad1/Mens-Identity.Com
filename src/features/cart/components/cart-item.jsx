import Image from "next/image";
import Link from "next/link";
import { ImageOff, X } from "lucide-react";

import { formatPrice } from "@/features/storefront/utils/storefront.utils";
import CartQuantitySelector from "./cart-quantity-selector";

export default function CartItem({ item, disabled, onUpdate, onRemove }) {
  const { product, variant, quantity } = item;
  const name = product?.name ?? "Unavailable product";
  const originalTotal = (variant?.price ?? 0) * quantity;
  const hasDiscount = item.isAvailable && originalTotal > item.totalPrice;

  return (
    <article className="grid grid-cols-[72px_minmax(0,1fr)_40px] items-start gap-x-3 gap-y-2 py-4 sm:grid-cols-[80px_minmax(0,1fr)_auto_auto_40px] sm:items-center sm:gap-x-4 sm:py-6">
      <div className="col-start-1 row-span-2 row-start-1 flex aspect-square w-full items-center justify-center overflow-hidden rounded-sm bg-surface-container-low text-text-muted sm:row-span-1 sm:row-start-1">
        {product?.image ? (
          <Image
            src={product.image}
            alt={name}
            width={80}
            height={80}
            className="h-full w-full object-contain"
          />
        ) : (
          <ImageOff size={24} aria-label="Image unavailable" />
        )}
      </div>

      <div className="col-start-2 row-start-1 min-w-0">
        <h3 className="wrap-break-word text-sm font-medium leading-6 text-on-surface">
          {product?.slug ? (
            <Link href={"/products/" + product.slug} className="hover:underline">{name}</Link>
          ) : name}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium leading-5 text-on-surface-variant">
          {variant?.color && (
            <span className="inline-flex items-center gap-1">
              Color:
              <span
                aria-hidden="true"
                className="size-3 rounded-full bg-surface-container-high ring-1 ring-outline-variant"
                style={{ backgroundColor: variant.color }}
              />
              {variant.color}
            </span>
          )}
          {variant?.size && <span>Size: {variant.size}</span>}
          {!variant?.color && !variant?.size && <span>{variant?.name ?? "Standard"}</span>}
        </div>
        {!item.isAvailable && (
          <p className="mt-1 text-sm text-error">
            {item.unavailableReason || "This item is currently unavailable."}
          </p>
        )}
      </div>

      <div className="col-start-2 row-start-2 flex flex-wrap items-baseline gap-x-2 sm:col-start-3 sm:row-start-1">
        <span className="whitespace-nowrap text-sm font-medium tabular-nums text-on-surface">
          {item.isAvailable ? formatPrice(item.totalPrice) : "Unavailable"}
        </span>
        {hasDiscount && (
          <span className="whitespace-nowrap text-xs text-text-muted line-through tabular-nums">
            {formatPrice(originalTotal)}
          </span>
        )}
      </div>

      <div className="col-start-2 row-start-3 sm:col-start-4 sm:row-start-1">
        <CartQuantitySelector
          item={item}
          disabled={disabled}
          onChange={(nextQuantity) => onUpdate(item.id, nextQuantity)}
        />
      </div>

      <button
        type="button"
        aria-label={"Remove " + name}
        disabled={disabled}
        onClick={() => onRemove(item.id)}
        className="col-start-3 row-start-1 inline-flex size-10 items-center justify-center rounded-sm bg-surface-container-low text-on-surface-variant hover:bg-surface-container disabled:opacity-40 sm:col-start-5"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </article>
  );
}
