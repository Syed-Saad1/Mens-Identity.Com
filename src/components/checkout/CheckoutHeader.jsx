import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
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
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-white">
      <div className="mx-auto hidden max-w-[1320px] items-center justify-between gap-6 px-8 py-4 lg:flex">
        <div className="flex items-center gap-5">
          <Link
            href={backHref}
            className="flex min-h-11 items-center gap-2 border-r border-outline-variant pr-5 text-sm font-semibold text-on-surface-variant hover:text-primary"
          >
            <ArrowLeft size={18} />
            {backLabel}
          </Link>

          <Link
            href="/"
            aria-label="Men’s Identity home"
            className="flex min-h-11 items-center font-display text-lg font-bold tracking-[-0.04em] text-on-surface"
          >
            Men’s Identity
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
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    step > index + 1
                      ? "bg-success text-white"
                      : step === index + 1
                        ? "bg-primary text-white"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  {step > index + 1 ? <Check size={14} /> : index + 1}
                </span>

                <span className="text-sm font-semibold">{label}</span>
              </div>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2 text-sm">
          <ShieldCheck size={18} className="text-success" />
          Secure Checkout
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-outline-variant px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Men’s Identity home"
            className="min-h-8 font-display text-base font-bold tracking-[-0.04em] text-on-surface"
          >
            Men’s Identity
          </Link>
          <span className="shrink-0 text-sm font-semibold tabular-nums">
            Rs. {total.toLocaleString("en-PK")}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            aria-label={backLabel}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-outline-variant"
          >
            <ArrowLeft size={20} />
          </Link>

          <div className="min-w-0">
            <h1 className="font-semibold text-base">{steps[step - 1]}</h1>

            <p className="text-xs text-slate-500">Step {step} of 3</p>
          </div>
        </div>

      </div>
    </header>
  );
}
