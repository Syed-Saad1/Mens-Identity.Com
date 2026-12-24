import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, CreditCard } from "lucide-react";

export default function HomeHero() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-4 py-7 sm:py-10 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-5 lg:gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Thoughtful finds, better everyday
          </p>
          <h1 className="max-w-xl text-balance text-[34px] font-bold leading-[1.12] tracking-[-0.045em] text-primary sm:text-4xl lg:text-[54px]">
            Everyday essentials, <span className="text-accent">considered.</span>
          </h1>

          <p className="max-w-prose text-sm leading-6 text-slate-600 lg:text-base lg:leading-7">
            Discover clever tech, audio, workspace, and home pieces selected for
            the way you live. Simple prices in rupees, delivered across Pakistan.
          </p>

          {}
          <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-4">
            <Link
              href="#featured"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#20314d] lg:min-h-12 lg:px-6 lg:text-sm"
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
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-slate-50 lg:min-h-12 lg:px-6 lg:text-sm"
            >
              <span className="lg:hidden">View Deals</span>
              <span className="hidden lg:inline">View Markdowns</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 lg:gap-5">
            <div>
              <Truck
                size={17}
                className="mb-2 text-accent"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-primary sm:text-sm">
                Rs. 360
              </p>
              <p className="text-[10px] text-slate-500 sm:text-xs">
                Nationwide delivery
              </p>
            </div>

            <div>
              <CreditCard
                size={17}
                className="mb-2 text-accent"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-primary sm:text-sm">
                COD & Card
              </p>
              <p className="text-[10px] text-slate-500 sm:text-xs">
                Flexible payment
              </p>
            </div>

            <div>
              <ShieldCheck
                size={17}
                className="mb-2 text-accent"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-primary sm:text-sm">
                Clear pricing
              </p>
              <p className="text-[10px] text-slate-500 sm:text-xs">
                Prices in rupees
              </p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <div className="relative aspect-[1.55/1] overflow-hidden rounded-xl bg-slate-100 shadow-[0_22px_60px_-35px_rgba(16,27,45,0.42)] sm:aspect-[1.65/1]">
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
