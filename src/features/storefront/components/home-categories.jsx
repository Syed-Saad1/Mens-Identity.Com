"use client";

import Image from "next/image";
import Link from "next/link";
import { usePublicCategories } from "../hooks/use-storefront";

function categoryHref(slug) {
  return `/products?category=${encodeURIComponent(slug)}`;
}

function CategoryImage({ category }) {
  if (!category?.image) {
    return (
      <div
        role="img"
        aria-label="Category photography pending"
        className="flex aspect-[4/3] h-full min-h-52 items-center justify-center bg-surface-container-high px-6 text-center xl:aspect-auto"
      >
        <p className="max-w-[20ch] text-sm text-on-surface-variant">
          Category photography pending
        </p>
      </div>
    );
  }

  return (
    <Image
      src={category.image}
      alt={category.name}
      fill
      sizes="(max-width: 1279px) 100vw, 52vw"
      className="object-cover"
    />
  );
}

export default function HomeCategories() {
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = usePublicCategories();

  const visibleCategories = categories.slice(0, 4);
  const imageCategory =
    visibleCategories.find((category) => category.image) ??
    visibleCategories[0];

  return (
    // <section id="categories" className="scroll-mt-24 bg-surface-container-low">
    //   <div className="content-frame grid min-h-[304px] grid-cols-1 items-center gap-8 py-10 xl:grid-cols-[minmax(0,0.9fr)_minmax(320px,1.1fr)] xl:gap-12 xl:py-12">
    //     <div>
    //       <h2 className="font-headline text-headline-md font-semibold text-on-surface">
    //         Shop by category
    //       </h2>
    //       <p className="mt-2 max-w-[42ch] text-body-md text-on-surface-variant">
    //         Browse the categories currently available in the store.
    //       </p>

    //       {isLoading ? (
    //         <div
    //           role="status"
    //           className="mt-6 grid grid-cols-2 gap-x-5"
    //           aria-label="Loading categories"
    //         >
    //           {Array.from({ length: 4 }).map((_, index) => (
    //             <div
    //               key={index}
    //               className="h-12 animate-pulse border-b border-outline-variant"
    //             />
    //           ))}
    //         </div>
    //       ) : isError ? (
    //         <div className="mt-6">
    //           <p role="alert" className="text-sm text-on-surface-variant">
    //             Categories are unavailable right now.
    //           </p>
    //           <button
    //             type="button"
    //             onClick={() => refetch()}
    //             className="mt-3 inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-medium text-on-primary hover:bg-secondary focus-visible:outline-focus"
    //           >
    //             Try again
    //           </button>
    //         </div>
    //       ) : visibleCategories.length === 0 ? (
    //         <p className="mt-6 text-sm text-on-surface-variant">
    //           No categories are available right now.
    //         </p>
    //       ) : (
    //         <nav aria-label="Product categories" className="mt-6">
    //           <ul className="grid grid-cols-2 gap-x-5">
    //             {visibleCategories.map((category) => (
    //               <li key={category.id} className="border-b border-outline-variant">
    //                 <Link
    //                   href={categoryHref(category.slug)}
    //                   className="flex min-h-11 items-center text-sm font-medium text-on-surface transition-colors hover:text-primary focus-visible:outline-focus"
    //                 >
    //                   {category.name}
    //                 </Link>
    //               </li>
    //             ))}
    //           </ul>
    //           <Link
    //             href="/products"
    //             className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-primary underline decoration-outline-variant underline-offset-4 hover:decoration-primary focus-visible:outline-focus"
    //           >
    //             View all products
    //           </Link>
    //         </nav>
    //       )}
    //     </div>

    //     <div className="relative min-h-52 overflow-hidden bg-surface xl:h-[304px]">
    //       {!isLoading && !isError && visibleCategories.length > 0 ? (
    //         <CategoryImage category={imageCategory} />
    //       ) : (
    //         <div
    //           aria-hidden="true"
    //           className="aspect-[4/3] bg-surface-container-high xl:aspect-auto xl:h-full"
    //         />
    //       )}
    //     </div>
    //   </div>
    // </section>
    <div></div>
  );
}
