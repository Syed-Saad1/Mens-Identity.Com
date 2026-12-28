"use client";

import { useEffect, useState } from "react";
import { MoreHorizontal, Star } from "lucide-react";
import ProductReviews from "./product-reviews";

const tabs = [
  { id: "product-description", label: "Details", icon: MoreHorizontal },
  { id: "product-reviews", label: "Reviews", icon: Star },
];

export default function ProductDetailDescription({ product, variant, userId, userRole, isAuthLoading }) {
  const [active, setActive] = useState("product-description");
  const attributes = [
    product.category?.name && `Category: ${product.category.name}`,
    product.brand && `Brand: ${product.brand}`,
    variant?.sku && `SKU: ${variant.sku}`,
  ].filter(Boolean);

  useEffect(() => {
    function syncHash() {
      if (window.location.hash === "#product-reviews") setActive("product-reviews");
      if (window.location.hash === "#product-description") setActive("product-description");
      if (["#product-reviews", "#product-description"].includes(window.location.hash)) {
        window.requestAnimationFrame(() => {
          document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
        });
      }
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  function selectTab(id) {
    setActive(id);
    window.history.replaceState(window.history.state, "", `#${id}`);
  }

  function handleKeyDown(event, index) {
    let next;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[next].id);
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
  }

  return (
    <section id="product-reviews" className="grid min-w-0 scroll-mt-24 grid-cols-1 gap-6 md:grid-cols-[240px_minmax(0,727px)] md:gap-8">
      <div role="tablist" aria-label="Product information" aria-orientation="vertical" className="flex flex-col gap-2 md:pt-8">
        {tabs.map(({ id, label, icon: Icon }, index) => (
          <button key={id} type="button" role="tab" id={`${id}-tab`}
            aria-selected={active === id} aria-controls={`${id}-panel`} tabIndex={active === id ? 0 : -1}
            onClick={() => selectTab(id)} onKeyDown={(event) => handleKeyDown(event, index)}
            className={`inline-flex min-h-11 items-center gap-3 rounded-lg px-6 text-left text-sm font-medium ${active === id ? "bg-surface-container-low text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low"}`}>
            <Icon size={20} aria-hidden="true" />{label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="product-description-panel" aria-labelledby="product-description-tab" hidden={active !== "product-description"} className="min-w-0">
        <h2 id="product-description" className="scroll-mt-24 text-base font-semibold text-on-surface">Detail</h2>
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-on-surface-variant">
          {product.description || "No description is available for this product."}
        </p>
        {attributes.length > 0 && (
          <ul className="mt-8 list-disc space-y-1 pl-5 text-sm leading-6 text-on-surface-variant">
            {attributes.map((attribute) => <li key={attribute} className="break-words">{attribute}</li>)}
          </ul>
        )}
      </div>
      <div role="tabpanel" id="product-reviews-panel" aria-labelledby="product-reviews-tab" hidden={active !== "product-reviews"} className="min-w-0">
        {active === "product-reviews" && <ProductReviews product={product} userId={userId} userRole={userRole} isAuthLoading={isAuthLoading} />}
      </div>
    </section>
  );
}
