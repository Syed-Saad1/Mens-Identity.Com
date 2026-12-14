import { Minus, Plus } from "lucide-react";

export default function ProductQuantitySelector({
  quantity,
  maxQuantity,
  onChange,
  disabled = false,
}) {
  return (
    <div className="flex items-center justify-between border-t border-outline-variant pt-md lg:justify-start lg:gap-md lg:border-0 lg:pt-0">
      <span className="font-label text-label-md text-on-surface">Quantity</span>

      <div className="inline-flex items-center rounded border border-outline-variant bg-surface">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={disabled || quantity <= 1}
          onClick={() => onChange(quantity - 1)}
          className="inline-flex h-9 w-9 items-center justify-center hover:bg-surface-container-low disabled:opacity-40 lg:h-10 lg:w-10"
        >
          <Minus size={18} />
        </button>

        <span className="w-8 text-center font-label text-label-md tabular-nums lg:w-10 lg:text-label-lg">
          {quantity}
        </span>

        <button
          type="button"
          aria-label="Increase quantity"
          disabled={disabled || quantity >= maxQuantity}
          onClick={() => onChange(quantity + 1)}
          className="inline-flex h-9 w-9 items-center justify-center hover:bg-surface-container-low disabled:opacity-40 lg:h-10 lg:w-10"
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}
