import Link from "next/link";
import { CreditCard, Headset, Truck } from "lucide-react";

const SHOPPING_DETAILS = [
  {
    icon: Truck,
    title: "Flat Rs. 360 delivery",
    description: "Shipping across Pakistan.",
  },
  {
    icon: CreditCard,
    title: "Two payment options",
    description: "Choose Stripe card payment or Cash on Delivery.",
  },
  {
    icon: Headset,
    title: "Order support",
    description: "View and manage your orders.",
    href: "/orders",
  },
];

export default function HomeSupport() {
  return (
    <section
      id="support"
      aria-label="Shopping and order information"
      className="bg-surface"
    >
      <div className="content-frame py-12 md:pb-16 md:pt-20 xl:pb-16 xl:pt-24">
        <div className="grid gap-9 md:min-h-[218px] md:grid-cols-3 md:gap-8 xl:gap-[54px]">
          {SHOPPING_DETAILS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="max-w-[328px]">
                <div className="flex size-12 items-center justify-center rounded-full bg-surface-container-low">
                  <Icon size={24} className="text-on-surface-variant" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-title-md text-on-surface">
                  {item.title}
                </h2>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mt-2 inline-block text-body-md text-on-surface-variant underline-offset-4 hover:text-primary hover:underline focus-visible:outline-focus"
                  >
                    {item.description}
                  </Link>
                ) : (
                  <p className="mt-2 text-body-md text-on-surface-variant">
                    {item.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
