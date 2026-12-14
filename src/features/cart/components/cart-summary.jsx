import { ArrowRight, Lock } from "lucide-react";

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
    <aside
      aria-label="Order summary"
      className="flex flex-col gap-sm rounded-md border border-outline-variant bg-surface p-md lg:col-span-4 lg:gap-lg lg:p-lg"
    >
      <h2 className="border-b border-outline-variant pb-sm font-headline text-title-md text-on-surface lg:pb-md lg:text-headline-sm">
        Order Summary
      </h2>

      <div className="flex flex-col gap-sm">
        <div className="hidden items-center justify-between gap-sm text-body-md lg:flex">
          <span className="text-on-surface-variant">
            Original Total ({summary?.totalQuantity ?? 0} items)
          </span>

          <span className="tabular-nums">{formatPrice(originalTotal)}</span>
        </div>

        <div className="flex justify-between gap-sm text-body-md lg:hidden">
          <span className="text-on-surface-variant">Subtotal</span>

          <span className="font-label tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-sm text-body-md">
          <span className="text-on-surface-variant">Product Discounts</span>

          <span className="font-label text-label-lg text-success tabular-nums">
            - {formatPrice(discounts)}
          </span>
        </div>

        <div className="hidden items-center justify-between gap-sm text-body-md lg:flex">
          <span className="text-on-surface-variant">Subtotal</span>

          <span className="font-label text-label-lg tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-sm text-body-md">
          <span className="text-on-surface-variant">
            <span className="hidden lg:inline">Shipping Estimate (Flat)</span>

            <span className="lg:hidden">Shipping (Flat)</span>
          </span>

          <span className="font-label text-label-lg tabular-nums">
            {formatPrice(shipping)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-outline-variant pt-md">
        <span className="font-title text-title-lg">Total</span>

        <span className="font-headline text-headline-md tabular-nums">
          {formatPrice(total)}
        </span>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onCheckout}
        className="inline-flex min-h-11 w-full items-center justify-center gap-sm rounded bg-primary px-md py-sm font-label text-label-lg text-on-primary hover:bg-on-surface disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-[48px]"
      >
        Proceed to Checkout
        <ArrowRight size={20} />
      </button>

      <div className="hidden items-start gap-sm rounded border border-outline-variant bg-background p-md lg:flex">
        <Lock size={18} className="shrink-0 text-primary" />

        <p className="text-body-sm text-on-surface-variant">
          Guest shoppers can review their cart freely. You will be prompted to
          sign in or verify your email before placing an order.
        </p>
      </div>

      {summary?.hasUnavailableItems && (
        <p className="text-body-sm text-error">
          Resolve unavailable items before proceeding to checkout.
        </p>
      )}
    </aside>
  );
}
