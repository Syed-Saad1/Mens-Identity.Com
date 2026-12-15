import Link from "next/link";

function formatPrice(amount) {
  return `Rs. ${Number(amount ?? 0).toLocaleString("en-PK")}`;
}

function SummaryRow({ label, amount, discount = false }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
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

export default function PaymentOrderSummary({ address, cart }) {
  const items = cart?.items ?? [];
  const summary = cart?.summary ?? {};

  const originalSubtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0,
  );

  const discountAmount = originalSubtotal - (summary.subtotal ?? 0);

  return (
    <aside className="hidden lg:flex lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex-col gap-6 sticky top-24">
      <h2 className="text-xl font-semibold">Order Summary</h2>

      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Deliver to</h3>

          <Link
            href={`/checkout/delivery?addressId=${encodeURIComponent(address.id)}`}
            className="text-sm font-medium text-orange-700 hover:underline"
          >
            Edit
          </Link>
        </div>

        <p className="text-sm font-medium">
          {address.fullName} • {address.phone}
        </p>

        <p
          className="text-sm text-slate-500 wrap-break
        -word"
        >
          {[
            address.addressLine,
            address.city,
            address.province,
            address.postalCode,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <SummaryRow
          label={`Subtotal (${items.length} items)`}
          amount={originalSubtotal}
        />

        <SummaryRow
          label="Product Discounts"
          amount={discountAmount}
          discount
        />

        <SummaryRow label="Flat Shipping" amount={summary.shippingCharge} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <span className="text-lg font-semibold">Total Payable</span>

        <span className="text-2xl font-bold tabular-nums">
          {formatPrice(summary.total)}
        </span>
      </div>
    </aside>
  );
}
