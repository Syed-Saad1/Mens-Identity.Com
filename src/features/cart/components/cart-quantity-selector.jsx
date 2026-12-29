import { Minus, Plus } from "lucide-react";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

export default function CartQuantitySelector({ item, disabled, onChange }) {
  const maxQuantity = Math.min(item.variant?.stock ?? 0, MAX_CART_ITEM_QUANTITY);
  const buttonClass = "inline-flex size-11 items-center justify-center text-on-surface hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40 sm:size-9";

  return (
    <div role="group" aria-label={"Quantity for " + (item.product?.name ?? "item")} className="inline-flex shrink-0 items-center rounded-sm border border-outline-variant bg-surface">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || item.quantity <= 1} onClick={() => onChange(item.quantity - 1)} className={buttonClass}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className="w-6 text-center text-sm font-medium tabular-nums" aria-live="polite">{item.quantity}</span>
      <button type="button" aria-label="Increase quantity" disabled={disabled || !item.isAvailable || item.quantity >= maxQuantity} onClick={() => onChange(item.quantity + 1)} className={buttonClass}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
