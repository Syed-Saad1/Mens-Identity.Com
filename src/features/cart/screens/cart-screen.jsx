"use client";

import { useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";

import { useShoppingCart } from "../hooks/use-shopping-cart";
import CartItem from "../components/cart-item";
import CartSummary from "../components/cart-summary";
import CartEmpty from "../components/cart-empty";
import CartSkeleton from "../components/cart-skeleton";
import CartPageHeader from "../components/cart-page-header";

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
    if (disabled || actionLock.current) return;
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
    if (!window.confirm("Clear your shopping cart?")) return;
    return runCartAction(() => cart.clearCart());
  }

  function handleCheckout() {
    if (checkoutDisabled) return;
    if (onCheckout) {
      onCheckout({ isAuthenticated: cart.isAuthenticated });
      return;
    }
    toast.info("Checkout is currently unavailable.");
  }

  if (cart.isLoading) return <CartSkeleton />;

  return (
    <main className="flex flex-1 flex-col bg-surface">
      <CartPageHeader />
      {cart.isError ? (
        <div className="content-frame flex flex-col items-center gap-4 py-12 text-center">
          <AlertCircle size={36} aria-hidden="true" />
          <h2 className="text-xl font-semibold">
            Unable to load shopping cart
          </h2>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-sm bg-primary px-6 py-3 text-sm font-medium text-on-primary"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="content-frame py-8 lg:py-12">
          {cart.mergePending && (
            <p
              role="alert"
              className="mb-6 rounded-sm border border-error bg-error-container p-4 text-sm text-error"
            >
              Your guest cart merge requires resolution. Cart changes are
              temporarily disabled.
            </p>
          )}
          {cart.items.length === 0 ? (
            <CartEmpty />
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,628px)_minmax(280px,320px)] lg:justify-between lg:gap-12">
              <section aria-labelledby="your-cart-title" className="min-w-0">
                <h2
                  id="your-cart-title"
                  className="border-b border-outline-variant pb-4 text-base font-semibold text-on-surface"
                >
                  Your cart
                </h2>
                <div className="divide-y divide-outline-variant">
                  {cart.items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      disabled={disabled}
                      onUpdate={handleUpdate}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>
              </section>
              <CartSummary
                items={cart.items}
                summary={cart.summary}
                disabled={checkoutDisabled}
                onCheckout={handleCheckout}
              />
            </div>
          )}
        </div>
      )}
    </main>
  );
}
