import { Truck, Landmark, Info } from "lucide-react";

export default function PaymentMethodCard({
  method,
  selected,
  onSelect,
  total,
  disabled = false,
}) {
  const isCOD = method === "COD";
  const Icon = isCOD ? Truck : Landmark;

  return (
    <div
      className={`bg-white rounded-lg p-4 lg:p-6 flex flex-col gap-4 ${
        selected ? "border-2 border-primary" : "border border-slate-200"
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
                {isCOD ? (
                  "Cash on Delivery (COD)"
                ) : (
                  <>
                    <span className="hidden lg:inline">
                      Manual Bank Transfer (IBFT / Raast)
                    </span>

                    <span className="lg:hidden">Bank Transfer</span>
                  </>
                )}
              </h2>
            </div>

            <span
              className={`px-2 py-1 rounded text-xs font-medium ${
                isCOD
                  ? "bg-slate-100 text-slate-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {isCOD ? "Pay at Doorstep" : "Manual Verification"}
            </span>
          </div>

          <p className="text-sm text-slate-500">
            {isCOD
              ? `Pay Rs. ${total.toLocaleString("en-PK")} in cash to the courier upon delivery. No advance payment required.`
              : "Select bank transfer and complete your payment after placing the order."}
          </p>
        </div>
      </label>

      {!isCOD && selected && (
        <>
          <div className="bg-background border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["Bank Name", "Account Title", "Account Number", "IBAN"].map(
              (label) => (
                <div key={label}>
                  <p className="text-xs text-slate-500">{label}</p>

                  <p className="text-sm font-medium mt-1">Not configured</p>
                </div>
              ),
            )}
          </div>

          <div className="flex items-start gap-2 text-sm text-slate-500">
            <Info size={18} className="shrink-0 text-primary" />

            <p>
              Do not transfer money yet. Payment instructions and proof
              submission will be available once bank transfer is configured.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                Transaction Reference ID
              </span>

              <input
                disabled
                placeholder="Available after payment setup"
                className="w-full min-h-11 border border-slate-200 rounded-lg px-3 bg-slate-50 text-sm"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                Payment Proof (Screenshot / Receipt)
              </span>

              <button
                type="button"
                disabled
                className="min-h-11 border border-dashed border-slate-300 rounded-lg text-sm text-slate-500"
              >
                Upload Receipt
              </button>

              <p className="text-xs text-slate-500">Available in Phase 9</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
