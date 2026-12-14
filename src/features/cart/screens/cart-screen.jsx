"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { ArrowLeft, ChevronRight, AlertCircle } from "lucide-react";

import { toast } from "sonner";

import { useShoppingCart } from "../hooks/use-shopping-cart";

import CartItem from "../components/cart-item";
import CartSummary from "../components/cart-summary";
import CartEmpty from "../components/cart-empty";
import CartSkeleton from "../components/cart-skeleton";

export default function CartScreen({ userId, isAuthLoading, onCheckout }) {
  const cart = useShoppingCart(userId, isAuthLoading);

  const actionLock = useRef(false);

  const [isUpdating, setIsUpdating] = useState(false);

  const disabled = cart.isPending || isUpdating || cart.mergePending;

  const checkoutDisabled =
    disabled ||
    cart.isLoading ||
    cart.isError ||
    !cart.summary ||
    cart.items.length === 0 ||
    cart.summary?.hasUnavailableItems ||
    (cart.isAuthenticated && !cart.summary?.canCheckout);

  async function runCartAction(action) {
    if (disabled || actionLock.current) {
      return;
    }

    actionLock.current = true;
    setIsUpdating(true);

    try {
      await action();
    } finally {
      actionLock.current = false;
      setIsUpdating(false);
    }
  }

  function handleUpdate(itemId, quantity) {
    return runCartAction(() => cart.updateItem(itemId, quantity));
  }

  function handleRemove(itemId) {
    return runCartAction(() => cart.removeItem(itemId));
  }

  function handleClear() {
    if (!window.confirm("Clear your shopping cart?")) {
      return;
    }

    return runCartAction(() => cart.clearCart());
  }

  function handleCheckout() {
    if (checkoutDisabled) return;

    if (onCheckout) {
      onCheckout({
        isAuthenticated: cart.isAuthenticated,
      });

      return;
    }

    toast.info("Checkout will be available in the next phase.");
  }

  if (cart.isLoading) {
    return <CartSkeleton />;
  }

  if (cart.isError) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-md px-md text-center">
        <AlertCircle size={40} />

        <h1 className="font-headline text-headline-md">
          Unable to load shopping cart
        </h1>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded bg-primary px-lg py-sm text-on-primary"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-md px-md py-md pb-2xl lg:gap-xl lg:px-xl lg:py-xl">
      <nav
        aria-label="Breadcrumb"
        className="hidden items-center gap-xs text-body-sm text-on-surface-variant lg:flex"
      >
        <Link href="/">Home</Link>

        <ChevronRight size={16} />

        <span className="text-on-surface">Shopping Cart</span>
      </nav>

      <div className="hidden items-center justify-between gap-md lg:flex">
        <h1 className="font-headline text-headline-lg">
          Shopping Cart ({cart.totalQuantity} items)
        </h1>

        <Link
          href="/products"
          className="inline-flex items-center gap-sm font-label text-label-lg"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>
      </div>

      <div className="flex items-center gap-md lg:hidden">
        <Link href="/products" aria-label="Continue shopping">
          <ArrowLeft size={22} />
        </Link>

        <h1 className="font-headline text-title-md">
          Cart ({cart.totalQuantity})
        </h1>
      </div>

      {cart.mergePending && (
        <div
          role="alert"
          className="rounded border border-error bg-error-container p-md text-body-sm text-error"
        >
          Your guest cart merge requires resolution. Cart changes are
          temporarily disabled.
        </div>
      )}

      {cart.items.length === 0 ? (
        <CartEmpty />
      ) : (
        <div className="grid grid-cols-1 items-start gap-md lg:grid-cols-12 lg:gap-xl">
          <section className="flex min-w-0 flex-col gap-md lg:col-span-8">
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                disabled={disabled}
                onUpdate={handleUpdate}
                onRemove={handleRemove}
              />
            ))}

            <button
              type="button"
              disabled={disabled}
              onClick={handleClear}
              className="self-end font-label text-label-md text-error hover:underline disabled:opacity-40"
            >
              Clear Cart
            </button>
          </section>

          <CartSummary
            items={cart.items}
            summary={cart.summary}
            disabled={checkoutDisabled}
            onCheckout={handleCheckout}
          />
        </div>
      )}
    </main>
  );
}
