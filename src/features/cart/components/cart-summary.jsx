import Link from "next/link";

import { formatPrice } from "@/features/storefront/utils/storefront.utils";

export default function CartSummary({ items, summary, disabled, onCheckout }) {
  const originalTotal = items
    .filter((item) => item.isAvailable)
    .reduce((total, item) => total + item.variant.price * item.quantity, 0);
  const subtotal = summary?.subtotal ?? 0;
  const shipping = summary?.shippingCharge ?? 0;
  const total = summary?.total ?? 0;
  const discounts = Math.max(0, originalTotal - subtotal);

  return (
    <aside aria-labelledby="cart-summary-title" className="flex min-w-0 flex-col rounded-sm border border-outline-variant bg-surface p-6">
      <h2 id="cart-summary-title" className="text-base font-semibold text-on-surface">Order Summary</h2>

      <dl className="mt-6 flex flex-col gap-3 text-sm leading-6">
        {discounts > 0 && (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-on-surface-variant">Original subtotal</dt>
              <dd className="text-right tabular-nums">{formatPrice(originalTotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-on-surface-variant">Product discounts</dt>
              <dd className="text-right text-success tabular-nums">− {formatPrice(discounts)}</dd>
            </div>
          </>
        )}
        <div className="flex justify-between gap-3">
          <dt className="text-on-surface-variant">Subtotal</dt>
          <dd className="text-right font-medium tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-on-surface-variant">Shipping (flat)</dt>
          <dd className="text-right font-medium tabular-nums">{formatPrice(shipping)}</dd>
        </div>
        <div className="mt-2 flex justify-between gap-3 border-t border-outline-variant pt-4 font-semibold">
          <dt>Total</dt>
          <dd className="text-right tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>

      {summary?.hasUnavailableItems && (
        <p role="alert" className="mt-4 text-sm text-error">
          Resolve unavailable items before proceeding to checkout.
        </p>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={onCheckout}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-6 py-3 text-sm font-medium text-on-primary hover:bg-on-surface disabled:cursor-not-allowed disabled:opacity-50"
      >
        Checkout
      </button>
      <Link href="/products" className="mt-3 self-center rounded-sm py-2 text-xs font-medium text-on-surface underline underline-offset-2">
        Continue Shopping
      </Link>
    </aside>
  );
}
