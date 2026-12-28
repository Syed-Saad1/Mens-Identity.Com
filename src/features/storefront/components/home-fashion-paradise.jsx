import Image from "next/image";
import Link from "next/link";

export default function HomeFashionParadise() {
  return (
    <section
      aria-labelledby="fashion-paradise-title"
      className="overflow-hidden border-y border-surface-container-low bg-linear-to-r from-surface-container-low to-surface"
    >
      <div className="content-frame">
        <div className="grid sm:min-h-[304px] sm:grid-cols-[minmax(0,1fr)_180px] sm:gap-6 xl:grid-cols-[minmax(0,1fr)_264px] xl:gap-0">
          <div className="min-w-0 pt-8 sm:pt-[52px]">
            <h2
              id="fashion-paradise-title"
              className="font-headline text-2xl font-bold leading-8 text-primary"
            >
              Browse Our Fashion Paradise!
            </h2>
            <p className="mt-5 max-w-[462px] text-sm leading-6 text-on-surface-variant">
              Step into a world of style and explore our diverse collection of
              clothing categories.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-sm bg-primary px-6 text-sm font-medium leading-6 text-on-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Start Browsing
              <span aria-hidden="true" className="text-lg leading-none">
                →
              </span>
            </Link>
          </div>

          <div className="relative mt-6 h-44 sm:mt-0 sm:h-[304px]" aria-hidden="true">
            <Image
              src="/images/mens-identity-category.png"
              alt=""
              width={433}
              height={574}
              sizes="(min-width: 1280px) 225px, (min-width: 640px) 180px, 160px"
              className="absolute bottom-[-10px] right-1/2 w-40 max-w-none translate-x-1/2 sm:bottom-[-12px] sm:right-0 sm:w-[180px] sm:translate-x-0 xl:bottom-auto xl:left-0 xl:right-auto xl:top-[-21px] xl:w-[225px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
