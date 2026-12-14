"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ChevronRight, CheckCircle, AlertCircle } from "lucide-react";

import { toast } from "sonner";

import { usePublicProduct } from "../hooks/use-storefront";

import { useShoppingCart } from "@/features/cart/hooks/use-shopping-cart";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

import { formatPrice, getVariantPrice } from "../utils/storefront.utils";

import ProductDetailGallery from "../components/product-detail-gallery";
import ProductVariantSelector from "../components/product-variant-selector";
import ProductQuantitySelector from "../components/product-quantity-selector";
import ProductPurchaseActions from "../components/product-purchase-actions";
import ProductDeliveryInfo from "../components/product-delivery-info";
import ProductDetailSkeleton from "../components/product-detail-skeleton";
import RelatedProducts from "../components/related-products";

export default function ProductDetailScreen({ slug, userId, isAuthLoading }) {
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
      isAuthLoading={isAuthLoading}
    />
  );
}

function ProductDetailContent({ product, userId, isAuthLoading }) {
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
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-lg px-md py-md pb-2xl lg:gap-2xl lg:px-xl lg:py-xl">
      {                        }
      <nav
        aria-label="Breadcrumb"
        className="hidden flex-wrap items-center gap-xs text-body-sm text-on-surface-variant lg:flex"
      >
        <Link href="/">Home</Link>

        <ChevronRight size={16} />

        <Link
          href={`/products?categories=${encodeURIComponent(
            product.category?.slug ?? "",
          )}`}
          className="hover:text-on-surface"
        >
          {product.category?.name ?? "Products"}
        </Link>

        <ChevronRight size={16} />

        <span className="font-label text-label-md text-on-surface">
          {product.name}
        </span>
      </nav>

      {                          }
      <section className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12 lg:gap-xl">
        {                          }
        <ProductDetailGallery
          key={selectedVariant?.id ?? product.id}
          product={product}
          variant={selectedVariant}
        />

        {                                 }
        <div className="flex min-w-0 flex-col gap-md rounded-md border border-outline-variant bg-surface p-md lg:col-span-6 lg:gap-lg lg:rounded-lg lg:p-xl">
          {                    }
          <div className="flex flex-col gap-md lg:gap-sm lg:border-b lg:border-outline-variant lg:pb-lg">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <span className="font-label text-label-sm text-on-surface-variant lg:text-label-md">
                {product.category?.name}

                {product.brand && (
                  <span className="hidden lg:inline">
                    {" • "}
                    {product.brand}
                  </span>
                )}
              </span>

              <span className="break-all font-mono text-mono-sm text-on-surface-variant">
                <span className="hidden lg:inline">SKU: </span>

                {selectedVariant?.sku ?? "—"}
              </span>
            </div>

            {                  }
            <h1 className="font-headline text-headline-md text-on-surface lg:text-headline-lg">
              {product.name}
            </h1>

            {             }
            <div className="flex flex-wrap items-baseline gap-sm lg:gap-md lg:pt-xs">
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                {price !== null ? formatPrice(price) : "Unavailable"}
              </span>

              {savings > 0 && (
                <>
                  <span className="text-body-md text-on-surface-variant line-through tabular-nums lg:text-body-lg">
                    {formatPrice(originalPrice)}
                  </span>

                  <span className="hidden rounded-sm bg-accent-container px-sm py-xs font-label text-label-sm text-on-accent-container lg:inline">
                    Save {formatPrice(savings)}
                  </span>
                </>
              )}
            </div>

            {                     }
            <div
              className={`inline-flex items-center gap-xs self-start rounded-sm px-sm py-xs ${
                stock > 0
                  ? "bg-success-container text-on-success-container"
                  : "bg-error-container text-on-error-container"
              }`}
            >
              {stock > 0 ? (
                <CheckCircle size={16} />
              ) : (
                <AlertCircle size={16} />
              )}

              <span className="font-label text-label-sm tabular-nums">
                {stock > 0 ? `In Stock — ${stock} units` : "Out of Stock"}
              </span>
            </div>
          </div>

          {                 }
          <p className="font-body text-body-md text-pretty text-on-surface-variant">
            {product.description}
          </p>

          {                       }
          <ProductVariantSelector
            variants={variants}
            selectedVariant={selectedVariant}
            onSelect={handleVariantChange}
            disabled={Boolean(pendingAction)}
          />

          {                          }
          <div className="flex flex-col gap-md lg:border-t lg:border-outline-variant lg:pt-sm">
            <ProductQuantitySelector
              quantity={safeQuantity}
              maxQuantity={maxQuantity}
              onChange={setQuantity}
              disabled={maxQuantity === 0 || Boolean(pendingAction)}
            />

            {stock > 0 && maxQuantity === 0 && (
              <p className="text-body-sm text-warning">
                You have reached the available quantity for this variant.
              </p>
            )}

            {cart.mergePending && (
              <p className="text-body-sm text-error">
                Your cart merge requires resolution.
              </p>
            )}

            {cart.isError && (
              <p className="text-body-sm text-error">
                Unable to load your shopping cart. Please refresh and try again.
              </p>
            )}

            <ProductPurchaseActions
              disabled={!canPurchase}
              pendingAction={pendingAction}
              onAddToCart={() => handlePurchase("cart")}
              onBuyNow={() => handlePurchase("buy")}
            />
          </div>

          {                                  }
          <ProductDeliveryInfo className="hidden lg:flex" />
        </div>
      </section>

      {                                 }
      <ProductDeliveryInfo className="lg:hidden" />

      {                      }
      <RelatedProducts
        product={product}
        onAddToCart={handleRelatedAdd}
        disabled={
          Boolean(pendingAction) ||
          cart.isLoading ||
          cart.isPending ||
          cart.isError
        }
      />
    </main>
  );
}
