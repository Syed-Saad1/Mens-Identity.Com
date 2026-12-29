import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";

import { formatPrice } from "@/features/storefront/utils/storefront.utils";

function SummaryRow({ label, amount, discount = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className={`text-right font-medium tabular-nums ${discount ? "text-success" : ""}`}>
        {discount && "− "}{formatPrice(amount)}
      </dd>
    </div>
  );
}

export default function CheckoutOrderSummary({ cart, isPending, disabled }) {
  const items = cart?.items ?? [];
  const summary = cart?.summary ?? {};
  const subtotal = summary.subtotal ?? 0;
  const originalSubtotal = items
    .filter((item) => item.isAvailable)
    .reduce((sum, item) => sum + (item.variant?.price ?? 0) * item.quantity, 0);
  const discount = Math.max(0, originalSubtotal - subtotal);

  return (
    <aside aria-labelledby="checkout-order-title" className="min-w-0 border-t border-outline-variant pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
      <h2 id="checkout-order-title" className="text-base font-semibold">Your Order</h2>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <ul aria-label="Order items" className="flex flex-wrap items-center gap-2">
          {items.slice(0, 3).map((item) => (
            <li key={item.id} className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-surface-container-low" title={`${item.product?.name ?? "Product"} · Qty ${item.quantity}`}>
              {item.product?.image ? (
                <Image src={item.product.image} alt="" width={24} height={32} className="h-8 w-6 object-contain" />
              ) : (
                <ImageOff size={18} aria-hidden="true" className="text-text-muted" />
              )}
              <span className="sr-only">{item.product?.name ?? "Product"}, quantity {item.quantity}</span>
            </li>
          ))}
          {items.length > 3 && <li className="text-sm text-on-surface-variant">+{items.length - 3} more</li>}
        </ul>
        <Link href="/cart" className="inline-flex min-h-11 items-center justify-center rounded-sm border border-input-border px-4 text-sm font-medium hover:bg-surface-container-low focus-visible:outline-focus">
          Edit Cart
        </Link>
      </div>

      <dl className="mt-8 flex flex-col gap-3 text-sm leading-6">
        {discount > 0 && (
          <>
            <SummaryRow label="Original subtotal" amount={originalSubtotal} />
            <SummaryRow label="Product discounts" amount={discount} discount />
          </>
        )}
        <SummaryRow label="Subtotal" amount={subtotal} />
        <SummaryRow label="Shipping (flat)" amount={summary.shippingCharge ?? 0} />
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-outline-variant pt-4 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(summary.total ?? 0)}</dd>
        </div>
      </dl>

      <button
        type="submit"
        form="delivery-address-form"
        disabled={isPending || disabled}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-6 py-3 text-sm font-medium text-on-primary hover:bg-on-surface focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Continue to Payment"}
      </button>
    </aside>
  );
}
