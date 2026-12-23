"use client";

import Link from "next/link";
import {
  Headphones,
  BatteryCharging,
  Coffee,
  Keyboard,
  Smartphone,
  Package,
  ChevronRight,
} from "lucide-react";

import { usePublicCategories } from "../hooks/use-storefront";

function getCategoryIcon(slug = "") {
  if (/audio|earbud|headphone/.test(slug)) {
    return Headphones;
  }

  if (/power|charg|battery/.test(slug)) {
    return BatteryCharging;
  }

  if (/home|kitchen/.test(slug)) {
    return Coffee;
  }

  if (/desk|workspace|keyboard/.test(slug)) {
    return Keyboard;
  }

  if (/electron|mobile|phone/.test(slug)) {
    return Smartphone;
  }

  return Package;
}

function CategoryCard({ category }) {
  const Icon = getCategoryIcon(category.slug);

  return (
    <Link
      href={`/products?category=${encodeURIComponent(category.slug)}`}
      className="flex items-center gap-2 rounded-md border border-slate-200 bg-surface p-4 transition-colors hover:border-primary lg:gap-4 lg:p-6"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded lg:size-12 lg:bg-slate-100">
        <Icon size={24} className="text-primary" aria-hidden="true" />
      </div>

      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-primary lg:text-base">
          {category.name}
        </h3>
      </div>
    </Link>
  );
}

function CategorySkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-4 rounded-md border border-slate-200 bg-surface p-4 lg:p-6">
      <div className="size-12 shrink-0 rounded bg-slate-200" />

      <div className="h-4 w-28 rounded bg-slate-200" />
    </div>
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

  return (
    <section
      id="categories"
      className="mx-auto max-w-[1280px] scroll-mt-24 px-4 py-8 lg:px-8 lg:py-12"
    >
      {}
      <div className="mb-4 flex items-center justify-between gap-4 lg:mb-6">
        <div>
          <h2 className="text-xl font-semibold text-primary lg:text-2xl">
            <span className="lg:hidden">Categories</span>
            <span className="hidden lg:inline">Shop by Category</span>
          </h2>

          <p className="mt-1 hidden text-sm text-slate-500 lg:block">
            Explore our available product categories.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-accent lg:text-sm"
        >
          <span className="lg:hidden">See all</span>
          <span className="hidden lg:inline">All Categories</span>

          <ChevronRight size={18} className="hidden lg:block" />
        </Link>
      </div>

      {}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <CategorySkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        
        <div className="rounded-md border border-slate-200 bg-surface p-6 text-center">
          <p className="text-sm text-slate-500">Unable to load categories.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded bg-primary px-4 py-2 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      ) : visibleCategories.length === 0 ? (
        
        <div className="rounded-md border border-slate-200 bg-surface p-6 text-center">
          <p className="text-sm text-slate-500">No categories available.</p>
        </div>
      ) : (
        
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-6">
          {visibleCategories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
}
