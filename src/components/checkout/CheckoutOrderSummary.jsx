import { ArrowRight } from "lucide-react";

function formatPrice(amount) {
  return `Rs. ${Number(amount ?? 0).toLocaleString("en-PK")}`;
}

function SummaryRow({ label, amount, discount = false }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-slate-500">{label}</span>

      <span
        className={`font-semibold tabular-nums ${
          discount ? "text-green-700" : ""
        }`}
      >
        {discount && "- "}
        {formatPrice(amount)}
      </span>
    </div>
  );
}

export default function CheckoutOrderSummary({ cart, isPending, disabled }) {
  const items = cart?.items ?? [];
  const summary = cart?.summary ?? {};

  const subtotal = summary.subtotal ?? 0;
  const shipping = summary.shippingCharge ?? 0;
  const total = summary.total ?? 0;

  const originalSubtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0,
  );

  const discountAmount = originalSubtotal - subtotal;

  return (
    <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-4">
      <h2 className="hidden lg:block text-xl font-semibold border-b border-slate-200 pb-4">
        Order Summary ({items.length})
      </h2>

      <div className="hidden lg:flex flex-col gap-3 border-b border-slate-200 pb-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {item.product.name}
              </p>

              <p className="text-sm text-slate-500">
                {[item.variant.color, item.variant.size, `Qty ${item.quantity}`]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </div>

            <span className="text-sm font-medium shrink-0 tabular-nums">
              {formatPrice(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      <div className="hidden lg:flex flex-col gap-3">
        <SummaryRow label="Subtotal" amount={originalSubtotal} />

        <SummaryRow
          label="Product Discounts"
          amount={discountAmount}
          discount
        />

        <SummaryRow label="Flat Shipping" amount={shipping} />
      </div>

      <div className="lg:hidden flex flex-col gap-3">
        <SummaryRow
          label={`Subtotal (${items.length} items)`}
          amount={subtotal}
        />

        <SummaryRow label="Flat Shipping" amount={shipping} />
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="font-semibold text-lg">Total</span>

        <span className="text-xl lg:text-2xl font-bold tabular-nums">
          {formatPrice(total)}
        </span>
      </div>

      <button
        type="submit"
        form="delivery-address-form"
        disabled={isPending || disabled}
        className="lg:hidden w-full min-h-11 bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Continue to Payment"}

        <ArrowRight size={18} />
      </button>
    </aside>
  );
}
