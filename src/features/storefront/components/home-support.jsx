import Link from "next/link";
import { Truck, CreditCard, ShieldCheck, Headset } from "lucide-react";

const SUPPORT_FEATURES = [
  {
    icon: Truck,
    title: "Flat Rs. 360 Shipping",
    description: "Nationwide delivery across Pakistan.",
  },
  {
    icon: CreditCard,
    title: "Flexible Payments",
    description: "Cash on Delivery and Stripe Card Payment.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Accounts",
    description: "Email OTP verification protects your account.",
  },
  {
    icon: Headset,
    title: "Order Support",
    description: "Track and manage your orders.",
    href: "/orders",
  },
];

export default function HomeSupport() {
  return (
    <section
      id="support"
      aria-label="Shopping benefits and support"
      className="border-t border-outline-variant bg-surface px-md py-xl lg:px-xl lg:py-2xl"
    >
      <div className="mx-auto hidden max-w-7xl grid-cols-2 gap-lg md:grid lg:grid-cols-4">
        {SUPPORT_FEATURES.map((feature) => {
          const Icon = feature.icon;

          return (
            <div key={feature.title} className="flex items-start gap-md">
              <div className="flex size-10 shrink-0 items-center justify-center rounded bg-surface-container-low">
                <Icon size={20} className="text-primary" aria-hidden="true" />
              </div>

              <div>
                <h3 className="font-title text-title-md text-on-surface">
                  {feature.title}
                </h3>

                {feature.href ? (
                  <Link
                    href={feature.href}
                    className="mt-xs block text-body-sm text-on-surface-variant hover:text-primary"
                  >
                    {feature.description}
                  </Link>
                ) : (
                  <p className="mt-xs text-body-sm text-on-surface-variant">
                    {feature.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-md rounded-md border border-outline-variant p-md md:hidden">
        <div className="flex items-center gap-sm">
          <Truck
            size={20}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />

          <div>
            <p className="font-label text-label-md text-on-surface">
              Flat Rs. 360 Nationwide Shipping
            </p>

            <p className="text-body-sm text-on-surface-variant">
              COD and Stripe supported.
            </p>
          </div>
        </div>

        <Link
          href="/orders"
          className="flex items-center gap-sm border-t border-outline-variant pt-md"
        >
          <Headset
            size={20}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />

          <div>
            <p className="font-label text-label-md text-on-surface">
              Order Support
            </p>

            <p className="text-body-sm text-on-surface-variant">
              Track and manage your orders.
            </p>
          </div>
        </Link>
      </div>
    </section>
  );
}
