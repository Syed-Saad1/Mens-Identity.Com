"use client";

import { Heart } from "lucide-react";

import { useWishlist } from "../hooks/use-wishlist";

export default function WishlistButton({ product, variant, className = "" }) {
  const { items, save, remove } = useWishlist();
  const isSaved = items.some((item) => item.productId === product?.id);

  function toggleWishlist() {
    if (isSaved) remove(product.id);
    else save(product, variant);
  }

  return (
    <button
      type="button"
      aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={isSaved}
      disabled={!product?.id}
      onClick={toggleWishlist}
      className={`inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60 ${className}`}
    >
      <Heart size={18} aria-hidden="true" fill={isSaved ? "currentColor" : "none"} />
    </button>
  );
}
