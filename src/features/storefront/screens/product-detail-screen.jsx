"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ChevronRight, AlertCircle } from "lucide-react";

import { usePublicProduct } from "../hooks/use-storefront";

import { useShoppingCart } from "@/features/cart/hooks/use-shopping-cart";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

import { formatPrice, getVariantPrice } from "../utils/storefront.utils";

import ProductDetailGallery from "../components/product-detail-gallery";
import ProductDetailDescription from "../components/product-detail-description";
import ProductVariantSelector from "../components/product-variant-selector";
import ProductQuantitySelector from "../components/product-quantity-selector";
import ProductPurchaseActions from "../components/product-purchase-actions";
import ProductDeliveryInfo from "../components/product-delivery-info";
import ProductDetailSkeleton from "../components/product-detail-skeleton";
import RelatedProducts from "../components/related-products";
import WishlistButton from "@/features/wishlist/components/wishlist-button";

export default function ProductDetailScreen({ slug, userId, userRole, isAuthLoading }) {
  const productQuery = usePublicProduct(slug);

  if (productQuery.isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (productQuery.isError || !productQuery.data) {
    const notFound = productQuery.error?.response?.status === 404;

    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-md px-md text-center">
        <AlertCircle size={40} className="text-on-surface-variant" />

        <h1 className="font-headline text-headline-md">
          {notFound ? "Product not found" : "Unable to load product"}
        </h1>

        {!notFound && (
          <button
            type="button"
            onClick={() => productQuery.refetch()}
            className="rounded bg-primary px-lg py-sm text-on-primary"
          >
            Try Again
          </button>
        )}

        <Link
          href="/products"
          className="font-label text-label-lg text-on-surface"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <ProductDetailContent
      key={productQuery.data.id}
      product={productQuery.data}
      userId={userId}
      userRole={userRole}
      isAuthLoading={isAuthLoading}
    />
  );
}

function ProductDetailContent({ product, userId, userRole, isAuthLoading }) {
  const router = useRouter();

  const cart = useShoppingCart(userId, isAuthLoading);

  const variants = (product.variants ?? []).filter(
    (variant) => variant.isActive !== false,
  );

  const defaultVariant =
    variants.find((variant) => variant.stock > 0) ?? variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id,
  );

  const [quantity, setQuantity] = useState(1);

  const [pendingAction, setPendingAction] = useState(null);

  const actionLock = useRef(false);

  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    defaultVariant;

  const price = selectedVariant ? getVariantPrice(selectedVariant) : null;

  const originalPrice = selectedVariant?.price ?? 0;

  const savings = price !== null ? originalPrice - price : 0;

  const stock = selectedVariant?.stock ?? 0;

  const existingQuantity =
    cart.items.find((item) => item.variantId === selectedVariant?.id)
      ?.quantity ?? 0;

  const maxQuantity = Math.max(
    0,
    Math.min(stock, MAX_CART_ITEM_QUANTITY) - existingQuantity,
  );

  const safeQuantity = Math.max(1, Math.min(quantity, maxQuantity));

  const canPurchase =
    Boolean(selectedVariant) &&
    maxQuantity > 0 &&
    !cart.isLoading &&
    !cart.isPending &&
    !cart.isError &&
    !pendingAction;

  function handleVariantChange(variantId) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }

  async function handlePurchase(action) {
    if (!canPurchase || actionLock.current) {
      return;
    }

    actionLock.current = true;
    setPendingAction(action);

    try {
      const success = await cart.addItem(
        product,
        selectedVariant,
        safeQuantity,
      );

      if (success && action === "buy") {
        router.push("/cart");
      }
    } finally {
      actionLock.current = false;
      setPendingAction(null);
    }
  }

  async function handleRelatedAdd(item, variant) {
    if (
      actionLock.current ||
      cart.isLoading ||
      cart.isPending ||
      cart.isError
    ) {
      return;
    }

    actionLock.current = true;
    setPendingAction("related");

    try {
      await cart.addItem(item, variant, 1);
    } finally {
      actionLock.current = false;
      setPendingAction(null);
    }
  }

  return (
    <main className="flex w-full flex-1 flex-col bg-surface">
      <div className="w-full bg-surface-container-low">
        <nav
          aria-label="Breadcrumb"
          className="content-frame flex min-h-12 flex-wrap items-center gap-2 py-2 text-sm text-on-surface-variant"
        >
          <Link href="/" className="hover:text-on-surface">Home</Link>
          <ChevronRight size={16} aria-hidden="true" />
          <Link href="/products" className="hover:text-on-surface">All products</Link>
          <ChevronRight size={16} aria-hidden="true" />
          <span aria-current="page" className="text-on-surface">{product.name}</span>
        </nav>
      </div>

      <div className="content-frame flex flex-col gap-12 py-8 lg:py-10">
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,534fr)_minmax(0,384fr)] lg:gap-[clamp(32px,8vw,120px)]">
          <ProductDetailGallery
            key={selectedVariant?.id ?? product.id}
            product={product}
            variant={selectedVariant}
          />

          <div className="flex min-w-0 flex-col items-start gap-6">
            <div className="flex flex-col items-start gap-3">
              <div className="flex w-full items-start justify-between gap-4">
                <h1 className="font-headline text-2xl font-bold text-on-surface">{product.name}</h1>
                <WishlistButton product={product} variant={selectedVariant} />
              </div>
              <span className={`rounded-full border px-4 py-0.5 text-xs font-medium ${stock > 0 ? "border-outline-variant text-on-surface" : "border-outline-variant text-on-surface-variant"}`}>
                {stock > 0 ? "In stock" : "Out of stock"}
              </span>
              <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                <span className="text-lg font-semibold text-on-surface">
                  {price !== null ? formatPrice(price) : "Unavailable"}
                </span>
                {savings > 0 && (
                  <span className="text-sm text-on-surface-variant line-through">{formatPrice(originalPrice)}</span>
                )}
              </div>
            </div>

            <ProductVariantSelector
              variants={variants}
              selectedVariant={selectedVariant}
              onSelect={handleVariantChange}
              disabled={Boolean(pendingAction)}
            />

            <ProductQuantitySelector
              quantity={safeQuantity}
              maxQuantity={maxQuantity}
              onChange={setQuantity}
              disabled={maxQuantity === 0 || Boolean(pendingAction)}
            />

            {stock > 0 && maxQuantity === 0 && (
              <p className="text-sm text-warning">You have reached the available quantity for this variant.</p>
            )}
            {cart.mergePending && (
              <p className="text-sm text-error">Your cart merge requires resolution.</p>
            )}
            {cart.isError && (
              <p className="text-sm text-error">Unable to load your shopping cart. Please refresh and try again.</p>
            )}

            <div className="w-full">
              <ProductPurchaseActions
                disabled={!canPurchase}
                pendingAction={pendingAction}
                onAddToCart={() => handlePurchase("cart")}
                onBuyNow={() => handlePurchase("buy")}
              />
            </div>
            <ProductDeliveryInfo />
          </div>
        </section>

        <ProductDetailDescription product={product} variant={selectedVariant} userId={userId} userRole={userRole} isAuthLoading={isAuthLoading} />

        <RelatedProducts
          product={product}
          onAddToCart={handleRelatedAdd}
          disabled={Boolean(pendingAction) || cart.isLoading || cart.isPending || cart.isError}
        />
      </div>
    </main>
  );
}
