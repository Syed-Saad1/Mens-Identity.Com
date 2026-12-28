import { Minus, Plus } from "lucide-react";

export default function ProductQuantitySelector({
  quantity,
  maxQuantity,
  onChange,
  disabled = false,
}) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">Quantity</span>
      <div className="inline-flex items-center rounded-sm border border-outline-variant">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={disabled || quantity <= 1}
          onClick={() => onChange(quantity - 1)}
          className="inline-flex size-10 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40"
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <span aria-live="polite" className="w-12 text-center text-sm font-medium tabular-nums text-on-surface">{quantity}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={disabled || quantity >= maxQuantity}
          onClick={() => onChange(quantity + 1)}
          className="inline-flex size-10 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40"
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
