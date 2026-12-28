import { PackageSearch } from "lucide-react";

import ProductCard from "./product-card";

export default function ProductGrid({
  products = [],
  onReset,
  onAddToCart,
  addingProductId,
}) {
  if (!products.length) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-md rounded-md border border-outline-variant bg-surface p-xl text-center">
        <PackageSearch size={40} className="text-on-surface-variant" />

        <h3 className="font-title text-title-md text-on-surface">
          No products found
        </h3>

        <p className="text-body-md text-on-surface-variant">
          Try adjusting your selected filters.
        </p>

        <button
          type="button"
          onClick={onReset}
          className="rounded bg-primary px-lg py-sm font-label text-label-md text-on-primary"
        >
          Reset all
        </button>
      </div>
    );
  }

  return (
    <div className="catalog-grid items-stretch">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          appearance={onAddToCart ? "default" : "listing"}
          onAddToCart={onAddToCart}
          isAdding={addingProductId === product.id}
        />
      ))}
    </div>
  );
}
