import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Package,
  Check,
} from "lucide-react";

const steps = ["Delivery Details", "Payment", "Review"];

export default function CheckoutHeader({
  step = 1,
  total = 0,
  backHref = "/cart",
  backLabel = "Back to Cart",
}) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="hidden lg:flex max-w-7xl mx-auto px-8 py-4 items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-sm hover:underline"
          >
            <ArrowLeft size={18} />
            {backLabel}
          </Link>

          <span className="text-slate-200">|</span>

          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center">
              <Package size={18} />
            </div>

            <span className="text-lg font-semibold">Product</span>
          </Link>
        </div>

        <nav aria-label="Checkout steps" className="flex items-center gap-4">
          {steps.map((label, index) => (
            <div key={label} className="flex items-center gap-4">
              {index > 0 && (
                <ChevronRight size={16} className="text-slate-500" />
              )}

              <div
                className="flex items-center gap-2"
                aria-current={step === index + 1 ? "step" : undefined}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                    step > index + 1
                      ? "bg-green-700 text-white"
                      : step === index + 1
                        ? "bg-primary text-white"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {step > index + 1 ? <Check size={14} /> : index + 1}
                </span>

                <span className="text-sm font-medium">{label}</span>
              </div>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2 text-sm">
          <ShieldCheck size={18} className="text-green-700" />
          Secure Checkout
        </div>
      </div>

      <div className="lg:hidden px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            aria-label={backLabel}
            className="w-10 h-10 border border-slate-200 rounded-lg flex items-center justify-center"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1 className="font-semibold text-base">{steps[step - 1]}</h1>

            <p className="text-xs text-slate-500">Step {step} of 3</p>
          </div>
        </div>

        <span className="text-sm font-semibold tabular-nums">
          Rs. {total.toLocaleString("en-PK")}
        </span>
      </div>
    </header>
  );
}
