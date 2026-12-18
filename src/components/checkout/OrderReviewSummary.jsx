import { CheckCircle, ArrowRight } from "lucide-react";
function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

function SummaryRow({ label, amount, discount = false, className = "" }) {
  return (
    <div
      className={`flex items-center justify-between gap-3 text-sm ${className}`}
    >
      <span className="text-slate-500">{label}</span>

      <span
        className={`font-medium tabular-nums ${
          discount ? "text-green-700" : ""
        }`}
      >
        {discount && "- "}
        {formatPrice(amount)}
      </span>
    </div>
  );
}
export default function OrderReviewSummary({
  pricing,
  onPlaceOrder,
  isPending,
  disabled,
  paymentMethod,
}) {
  const { subtotal, discountAmount, shippingAmount, totalAmount } = pricing;

  const discountedSubtotal = subtotal - discountAmount;
  const isStripe = paymentMethod === "STRIPE";
  return (
    <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-4">
      <h2 className="hidden lg:block text-xl font-semibold border-b border-slate-200 pb-4">
        Final Summary
      </h2>

      <div className="flex flex-col gap-2">
        <SummaryRow
          label="Original Total"
          amount={subtotal}
          className="hidden lg:flex"
        />

        <SummaryRow label="Subtotal" amount={subtotal} className="lg:hidden" />

        <SummaryRow
          label="Product Discounts"
          amount={discountAmount}
          discount
        />

        <SummaryRow
          label="Subtotal"
          amount={discountedSubtotal}
          className="hidden lg:flex"
        />

        <SummaryRow label="Flat Shipping" amount={shippingAmount} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <span className="text-base lg:text-lg font-semibold">Grand Total</span>

        <span className="text-xl lg:text-2xl font-bold tabular-nums">
          {formatPrice(totalAmount)}
        </span>
      </div>

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={disabled || isPending}
        className="w-full min-h-11 lg:min-h-[48px] bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50"
      >
        {isPending
          ? "Processing Order..."
          : isStripe
            ? "Place Order & Pay"
            : "Place Order"}

        {isStripe ? <ArrowRight size={20} /> : <CheckCircle size={20} />}
      </button>
      <p className="hidden lg:block text-xs text-slate-500 text-center">
        By placing this order, you agree to Product&apos;s Terms &amp; Return
        Policy.
      </p>
    </aside>
  );
}
