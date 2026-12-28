"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { usePublicProducts } from "../hooks/use-storefront";
import ProductCard from "./product-card";

const gridClass =
  "grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 lg:grid-cols-4";

export default function HomeFeaturedProducts() {
  const [activeTab, setActiveTab] = useState("featured");

  useEffect(() => {
    const selectFromHash = () => {
      if (window.location.hash === "#new-arrivals") {
        setActiveTab("latest");
      }
    };

    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  const isFeatured = activeTab === "featured";
  const { data, isPending, isPlaceholderData, isError, refetch } =
    usePublicProducts({
      page: 1,
      limit: 4,
      ...(isFeatured ? { featured: true } : { sort: "newest" }),
    });
  const products = data?.products ?? [];

  return (
    <section
      id="new-arrivals"
      aria-label="Featured and latest clothing"
      className="scroll-mt-24 bg-surface"
    >
      <div className="content-frame pb-12 pt-8">
        <div
          role="tablist"
          aria-label="Homepage products"
          className="flex items-center justify-center gap-3"
        >
          {[
            ["featured", "Featured"],
            ["latest", "Latest"],
          ].map(([value, label]) => (
            <button
              key={value}
              id={`home-products-${value}-tab`}
              type="button"
              role="tab"
              aria-selected={activeTab === value}
              aria-controls="home-products-panel"
              onClick={() => setActiveTab(value)}
              className={`min-h-11 rounded-full px-4 text-sm leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                activeTab === value
                  ? "border border-outline-variant font-medium text-on-surface"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          id="home-products-panel"
          role="tabpanel"
          aria-labelledby={`home-products-${activeTab}-tab`}
          className="mt-4"
        >
          {isError ? (
            <div
              role="alert"
              className="border border-outline-variant px-6 py-12 text-center"
            >
              <p className="text-sm text-on-surface-variant">
                {isFeatured ? "Featured" : "Latest"} products couldn’t be
                loaded.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 min-h-11 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:bg-secondary focus-visible:outline-focus"
              >
                Try again
              </button>
            </div>
          ) : isPending || isPlaceholderData ? (
            <div role="status" className={gridClass}>
              <span className="sr-only">Loading {activeTab} products</span>
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} aria-hidden="true" className="px-2 py-4">
                  <div className="aspect-[31/39] animate-pulse rounded-sm bg-surface-container-low" />
                  <div className="mt-6 h-5 w-4/5 animate-pulse rounded-sm bg-surface-container" />
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-8 w-20 animate-pulse rounded-full bg-surface-container-low" />
                    <div className="h-5 w-16 animate-pulse rounded-sm bg-surface-container" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-on-surface-variant">
              No {isFeatured ? "featured" : "recent"} products are available
              right now.
            </p>
          ) : (
            <div className={gridClass}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  appearance="best-selling"
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 text-center"></div>
      </div>
    </section>
  );
}
