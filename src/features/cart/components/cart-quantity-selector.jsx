import { Minus, Plus } from "lucide-react";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

export default function CartQuantitySelector({ item, disabled, onChange }) {
  const maxQuantity = Math.min(
    item.variant?.stock ?? 0,
    MAX_CART_ITEM_QUANTITY,
  );

  const buttonClass =
    "inline-flex h-7 w-7 items-center justify-center text-on-surface hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40 lg:h-9 lg:w-9";

  return (
    <div className="inline-flex shrink-0 items-center rounded border border-outline-variant bg-surface">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || item.quantity <= 1}
        onClick={() => onChange(item.quantity - 1)}
        className={buttonClass}
      >
        <Minus size={16} />
      </button>

      <span className="w-6 text-center font-label text-label-sm tabular-nums lg:w-9 lg:text-label-md">
        {item.quantity}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || !item.isAvailable || item.quantity >= maxQuantity}
        onClick={() => onChange(item.quantity + 1)}
        className={buttonClass}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
