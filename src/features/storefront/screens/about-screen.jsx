import Image from "next/image";
import { PackageCheck, Truck, CreditCard } from "lucide-react";

const FEATURES = [
  {
    icon: PackageCheck,
    title: "Curated Products",
    description:
      "Explore a selected collection of electronics, smart home products, and everyday essentials.",
  },
  {
    icon: Truck,
    title: "Flat Rs. 360 Shipping",
    description: "Enjoy a predictable delivery charge across Pakistan.",
  },
  {
    icon: CreditCard,
    title: "Flexible Payments",
    description: "Pay through Cash on Delivery or Stripe Card Payment.",
  },
];

export default function AboutScreen() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-xl px-md py-xl lg:px-xl">
      <section className="grid grid-cols-1 items-center gap-xl rounded-lg border border-outline-variant bg-surface p-md lg:grid-cols-2 lg:p-xl">
        <div className="flex flex-col gap-md">
          <span className="w-fit rounded-sm bg-accent-container px-sm py-xs font-label text-label-sm text-on-accent-container">
            About Product Pakistan
          </span>

          <h1 className="font-headline text-headline-md text-on-surface lg:text-headline-lg">
            Chinese innovation, delivered across Pakistan.
          </h1>

          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Product brings together curated electronics, workspace accessories,
            smart home products, and everyday essentials for Pakistani shoppers.
            Our goal is to make online shopping convenient with transparent PKR
            pricing, flexible payments, and flat Rs. 360 nationwide shipping.
          </p>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-lg border border-outline-variant">
          <Image
            src="/images/about-product.png"
            alt="Product electronics and hardware collection"
            fill
            preload
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-lg md:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;

          return (
            <article
              key={feature.title}
              className="flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface p-lg"
            >
              <Icon
                size={28}
                className="text-on-accent-container"
                aria-hidden="true"
              />

              <h2 className="font-title text-title-md text-on-surface">
                {feature.title}
              </h2>

              <p className="text-body-sm text-on-surface-variant">
                {feature.description}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
