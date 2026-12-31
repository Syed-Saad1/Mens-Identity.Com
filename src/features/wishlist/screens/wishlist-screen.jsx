"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Heart, ImageOff, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import CustomerOrderGuard, { OrderPageMessage } from "@/components/orders/CustomerOrderGuard";
import AccountOrderLayout from "@/components/orders/AccountOrderLayout";
import { useShoppingCart } from "@/features/cart/hooks/use-shopping-cart";
import { usePublicProduct } from "@/features/storefront/hooks/use-storefront";
import { formatPrice, getVariantPrice } from "@/features/storefront/utils/storefront.utils";
import { useWishlist } from "../hooks/use-wishlist";
import { Skeleton } from "@/components/ui/skeleton";

export default function WishlistScreen() {
  return (
    <CustomerOrderGuard redirectPath="/account/wishlist">
      {(user) => <WishlistContent key={user.id} userId={user.id} />}
    </CustomerOrderGuard>
  );
}

function WishlistContent({ userId }) {
  const { items, remove } = useWishlist();
  const cart = useShoppingCart(userId, false);
  const [addingId, setAddingId] = useState(null);

  async function addToCart(item, product, variant) {
    if (!variant || variant.isActive === false || variant.stock < 1) {
      toast.error("This saved option is unavailable. Choose an available option on the product page.");
      return;
    }
    setAddingId(item.productId);
    try {
      await cart.addItem(product, variant, 1);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <div className="bg-surface text-on-surface">
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em]">My Account</h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">Men’s Identity</Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span>My Account</span>
          </nav>
        </div>
      </header>

      <AccountOrderLayout activeSection="wishlist">
        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Wishlist</h2>
            {items.length > 0 && (
              <span className="text-sm text-on-surface-variant">{items.length} {items.length === 1 ? "item" : "items"}</span>
            )}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-sm bg-surface-container-low p-8 text-center">
              <Heart size={36} className="text-on-surface-variant" aria-hidden="true" />
              <h3 className="font-semibold">Your wishlist is empty</h3>
              <p className="max-w-sm text-sm text-on-surface-variant">Save pieces you like from product cards or product pages, and they’ll be collected here on this browser.</p>
              <Link href="/products" className="inline-flex min-h-10 items-center justify-center rounded-sm bg-primary px-5 text-sm font-medium text-on-primary focus-visible:outline-focus">Explore products</Link>
            </div>
          ) : (
            <div className="divide-y divide-divider border-y border-divider">
              {items.map((item) => (
                <WishlistRow
                  key={item.productId}
                  item={item}
                  isAdding={addingId === item.productId || cart.isPending}
                  onRemove={() => remove(item.productId)}
                  onAdd={addToCart}
                />
              ))}
            </div>
          )}
        </section>
      </AccountOrderLayout>
    </div>
  );
}

function WishlistRow({ item, isAdding, onRemove, onAdd }) {
  const productQuery = usePublicProduct(item.slug);
  const product = productQuery.data;
  const variant = product?.variants?.find((entry) => entry.id === item.variantId);
  const canAdd = Boolean(variant && variant.isActive !== false && variant.stock > 0);
  const image = variant?.image || product?.images?.[0] || item.image;
  const title = product?.name || item.name;
  const price = variant ? getVariantPrice(variant) : null;
  const savedDate = item.savedAt ? new Date(item.savedAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" }) : null;

  return (
    <article className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <Link href={`/products/${item.slug}`} aria-label={`View ${title}`} className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-container-low p-2.5 focus-visible:outline-focus">
          {image ? <Image src={image} width={64} height={80} alt={title} className="h-full w-full object-contain" /> : <ImageOff size={24} className="text-on-surface-variant" aria-hidden="true" />}
        </Link>
        <div className="min-w-0">
          <Link href={`/products/${item.slug}`} className="line-clamp-2 text-sm font-medium leading-6 text-on-surface hover:underline">{title}</Link>
          {savedDate && <p className="text-xs leading-5 text-on-surface-variant">Saved {savedDate}</p>}
          {item.color || item.size ? <p className="text-xs leading-5 text-on-surface-variant">{[item.color, item.size].filter(Boolean).join(" · ")}</p> : null}
          <button type="button" onClick={onRemove} className="mt-1 inline-flex min-h-7 items-center gap-1 text-xs font-medium text-on-surface underline underline-offset-2 hover:text-primary focus-visible:outline-focus">
            <Trash2 size={13} aria-hidden="true" /> Remove item
          </button>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 pl-24 sm:justify-end sm:pl-0">
        {productQuery.isLoading ? (
          <Skeleton className="h-4 w-14" />
        ) : (
          <span className="text-sm font-medium tabular-nums">{price !== null ? formatPrice(price) : "—"}</span>
        )}
        {canAdd ? (
          <button type="button" disabled={isAdding} onClick={() => onAdd(item, product, variant)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm border border-outline px-4 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50">
            <ShoppingBag size={16} aria-hidden="true" /> {isAdding ? "Adding…" : "Add to cart"}
          </button>
        ) : (
          <Link href={`/products/${item.slug}`} className="inline-flex min-h-10 items-center justify-center rounded-sm border border-outline px-4 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-focus">View options</Link>
        )}
      </div>
    </article>
  );
}
