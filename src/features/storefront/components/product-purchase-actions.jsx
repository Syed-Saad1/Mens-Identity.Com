import { LoaderCircle } from "lucide-react";

export default function ProductPurchaseActions({
  disabled,
  pendingAction,
  onAddToCart,
  onBuyNow,
}) {
  const isPending = Boolean(pendingAction);

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={onAddToCart}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary transition-colors hover:bg-on-surface disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pendingAction === "cart" && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
        {pendingAction === "cart" ? "Adding..." : "Add to cart"}
      </button>
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={onBuyNow}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm border border-outline-variant px-6 text-sm font-medium text-on-surface hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pendingAction === "buy" && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
        {pendingAction === "buy" ? "Processing..." : "Buy now"}
      </button>
    </div>
  );
}
