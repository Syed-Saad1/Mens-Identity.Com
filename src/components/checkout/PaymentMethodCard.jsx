import { Truck, CreditCard, ShieldCheck, ExternalLink } from "lucide-react";

export default function PaymentMethodCard({
  method,
  selected,
  onSelect,
  total,
  disabled = false,
}) {
  const isCOD = method === "COD";
  const isStripe = method === "STRIPE";

  if (!isCOD && !isStripe) {
    return null;
  }

  const Icon = isCOD ? Truck : CreditCard;

  return (
    <div
      className={`flex flex-col gap-4 rounded-lg bg-white p-4 sm:p-5 lg:p-6 ${
        selected ? "border-2 border-primary" : "border border-outline-variant"
      }`}
    >
      <label className="flex items-start gap-4 cursor-pointer">
        <input
          type="radio"
          name="paymentMethod"
          value={method}
          checked={selected}
          disabled={disabled}
          onChange={() => onSelect(method)}
          className="mt-1 accent-primary"
        />

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon
                size={22}
                className="hidden lg:block shrink-0 text-primary"
              />

              <h2 className="font-semibold text-sm lg:text-base">
                {isCOD ? "Cash on Delivery (COD)" : "Credit / Debit Card"}
              </h2>
            </div>

            <span
              className={`px-2 py-1 rounded text-xs font-medium ${
                isCOD
                  ? "bg-surface-container-low text-on-surface-variant"
                  : "bg-success-container text-on-success-container"
              }`}
            >
              {isCOD ? "Pay at Doorstep" : "Secure Payment"}
            </span>
          </div>

          <p className="text-sm text-slate-500">
            {isCOD
              ? `Pay Rs. ${total.toLocaleString("en-PK")} in cash to the courier upon delivery. No advance payment required.`
              : "Pay online using your credit or debit card through Stripe."}
          </p>
        </div>
      </label>

      {isStripe && selected && (
        <>
          <div className="bg-background border border-slate-200 rounded-lg p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="shrink-0 text-primary" />

                <span className="text-sm font-semibold">Secure Checkout</span>
              </div>

              <span className="text-lg font-bold text-[#635BFF]">stripe</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-sm text-slate-500">Amount to Pay</span>

              <span className="text-base font-bold">
                Rs. {total.toLocaleString("en-PK")}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-sm text-slate-500">
            <ExternalLink size={18} className="shrink-0 text-primary" />

            <p>
              After placing your order, you will be redirected to Stripe&apos;s
              secure checkout page to complete your payment. Your card details
              are handled by Stripe.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
