import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

const SHOPPING_STEPS = [
  {
    number: "01",
    title: "Browse clothing",
    description:
      "Explore the available products and categories to find styles for your wardrobe.",
  },
  {
    number: "02",
    title: "Review the details",
    description:
      "Check product images, available options, stock, and price before you decide.",
  },
  {
    number: "03",
    title: "Place your order",
    description:
      "Add your delivery details, review the total with flat Rs. 360 shipping, and choose Stripe or Cash on Delivery.",
  },
];

export default function AboutScreen() {
  return (
    <main className="flex-1 bg-surface">
      <section className="bg-surface-container-low">
        <div className="content-frame flex flex-col items-start gap-8 py-10 sm:py-14 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-sm text-on-surface-variant"
          >
            <Link
              href="/"
              className="min-h-10 content-center hover:text-primary"
            >
              Home
            </Link>
            <ChevronRight aria-hidden="true" size={16} />
            <span aria-current="page" className="font-medium text-on-surface">
              About
            </span>
          </nav>

          <div className="max-w-[760px]">
            <h1 className="font-headline text-display-lg-mobile text-on-surface sm:text-display-lg">
              Men’s clothing for everyday style.
            </h1>
            <p className="mt-5 max-w-[660px] text-body-lg leading-7 text-on-surface-variant">
              Men’s Identity is an online destination for men’s clothing. Browse
              available styles, review product details, and place an order
              online.
            </p>
            <Link
              href="/products"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary transition-colors hover:bg-secondary focus-visible:outline-focus"
            >
              Shop clothing
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="how-to-shop"
        aria-labelledby="how-to-shop-title"
        className="content-frame py-12 sm:py-16 lg:py-20"
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(220px,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
          <div className="max-w-sm">
            <h2
              id="how-to-shop-title"
              className="font-headline text-headline-lg text-on-surface"
            >
              A clear way to shop
            </h2>
            <p className="mt-3 text-body-md text-on-surface-variant">
              Find clothing, make an informed choice, and complete your order
              through the store.
            </p>
          </div>

          <ol className="divide-y divide-divider border-y border-divider">
            {SHOPPING_STEPS.map((step) => (
              <li
                key={step.number}
                className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[64px_minmax(0,1fr)] sm:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="pt-0.5 font-headline text-title-lg font-semibold tabular-nums text-text-subtle"
                >
                  {step.number}
                </span>
                <div className="max-w-xl">
                  <h3 className="font-title text-title-lg text-on-surface">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-body-md text-on-surface-variant">
                    {step.description}
                  </p>
                  {step.number === "01" && (
                    <Link
                      href="/products"
                      className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary underline decoration-outline-variant underline-offset-4 hover:decoration-primary focus-visible:outline-focus"
                    >
                      Browse all clothing
                      <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-divider bg-white-container-low">
        <div className="content-frame flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">
              Have a question about an order?
            </h2>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Visit contact and support for order, payment, and delivery help.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border border-outline bg-surface px-5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-focus"
          >
            Contact and support
          </Link>
        </div>
      </section>
    </main>
  );
}
