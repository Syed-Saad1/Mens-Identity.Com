import { ShoppingCart, Zap, LoaderCircle } from "lucide-react";

export default function ProductPurchaseActions({
  disabled,
  pendingAction,
  onAddToCart,
  onBuyNow,
}) {
  const isPending = Boolean(pendingAction);

  return (
    <div className="grid grid-cols-2 gap-sm pt-xs lg:gap-md lg:pt-0">
      {                 }
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={onAddToCart}
        className="inline-flex min-h-11 items-center justify-center gap-sm rounded bg-primary px-sm font-label text-label-md text-on-primary transition-colors hover:bg-on-surface disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-[48px] lg:px-lg lg:text-label-lg"
      >
        {pendingAction === "cart" ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : (
          <ShoppingCart size={20} className="hidden lg:block" />
        )}

        {pendingAction === "cart" ? "Adding..." : "Add to Cart"}
      </button>

      {             }
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={onBuyNow}
        className="inline-flex min-h-11 items-center justify-center gap-sm rounded bg-accent px-sm font-label text-label-md text-on-accent transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-[48px] lg:px-lg lg:text-label-lg"
      >
        {pendingAction === "buy" ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : (
          <Zap size={20} className="hidden lg:block" />
        )}

        {pendingAction === "buy" ? "Processing..." : "Buy Now"}
      </button>
    </div>
  );
}
