import Image from "next/image";
import Link from "next/link";

export default function HomeHero() {
  return (
    <section className="overflow-hidden bg-surface-container-low">
      <div className="content-frame grid items-center gap-6 pt-10 sm:gap-8 sm:pt-12 lg:min-h-[440px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 lg:pt-0">
        <div className="flex flex-col items-start">
          <h1 className="text-headline-lg font-semibold text-on-surface">
            Fresh arrivals online
          </h1>
          <p className="mt-2.5 text-body-md text-on-surface-variant">
            Explore the latest products added to the store.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-12">
            <Link
              href="/products?sort=newest"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary transition-colors hover:bg-secondary focus-visible:outline-focus"
            >
              View new arrivals
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/products"
              className="inline-flex min-h-11 items-center text-sm font-medium text-on-surface-variant underline decoration-outline-variant underline-offset-4 transition-colors hover:text-on-surface hover:decoration-on-surface focus-visible:outline-focus"
            >
              Shop all clothing
            </Link>
          </div>
        </div>

        <figure className="relative mx-auto h-[300px] w-full max-w-[340px] overflow-hidden lg:mx-0 lg:h-[440px] lg:overflow-visible lg:-translate-x-4">
          <div
            aria-hidden="true"
            className="absolute bottom-[-45px] right-1/2 size-[260px] translate-x-1/2 rounded-full bg-surface-container sm:bottom-[-35px] lg:bottom-auto lg:right-0 lg:top-[89px] lg:size-[340px] lg:translate-x-0"
          />
          <Image
            src="/images/mens-identity-hero.png"
            alt="Model wearing a white graphic T-shirt"
            width={765}
            height={1122}
            sizes="(min-width: 1024px) 260px, 210px"
            preload
            className="absolute bottom-[-8px] right-1/2 w-[210px] max-w-none translate-x-1/2 lg:bottom-auto lg:right-0 lg:top-[66px] lg:w-[260px] lg:translate-x-0"
          />
        </figure>
      </div>
    </section>
  );
}
