import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HomeHero() {
  return (
    <section className="border-b border-slate-200 bg-surface">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-4 px-4 py-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
        {}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-6 lg:gap-6">
          <h1 className="text-balance text-[32px] font-bold leading-tight text-primary lg:text-5xl">
            Curated Chinese Tech & Home Essentials.
          </h1>

          <p className="max-w-prose text-sm leading-relaxed text-slate-500 lg:text-base">
            Discover smart electronics, workspace gear, and home essentials
            priced in PKR. Delivered nationwide for a flat Rs. 360 fee with Cash
            on Delivery or Stripe Card Payment.
          </p>

          {}
          <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-4">
            <Link
              href="#featured"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded bg-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 lg:min-h-12 lg:px-6 lg:text-sm"
            >
              Shop Featured
              <ArrowRight
                size={20}
                className="hidden lg:block"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="#discounted"
              className="inline-flex min-h-11 items-center justify-center rounded border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-slate-50 lg:min-h-12 lg:px-6 lg:text-sm"
            >
              <span className="lg:hidden">View Deals</span>
              <span className="hidden lg:inline">View Markdowns</span>
            </Link>
          </div>

          <div className="hidden grid-cols-3 gap-6 border-t border-slate-200 pt-4 lg:grid">
            <div>
              <p className="font-semibold text-primary">Rs. 360</p>
              <p className="text-xs text-slate-500">Flat shipping</p>
            </div>

            <div>
              <p className="font-semibold text-primary">COD & Card</p>
              <p className="text-xs text-slate-500">Flexible pay</p>
            </div>

            <div>
              <p className="font-semibold text-primary">PKR</p>
              <p className="text-xs text-slate-500">Local pricing</p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <Image
              src="/images/home-hero.png"
              alt="Curated electronics and home essentials"
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
