"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ShoppingBag, X, ImageOff } from "lucide-react";

import { toast } from "sonner";

import { formatPrice } from "@/features/storefront/utils/storefront.utils";

import { useShoppingCart } from "../hooks/use-shopping-cart";
import Image from "next/image";

export default function MiniCartDrawer({
  open,
  onClose,
  userId,
  isAuthLoading,
  onCheckout,
}) {
  const dialogRef = useRef(null);
  const actionLock = useRef(false);

  const [isRemoving, setIsRemoving] = useState(false);

  const cart = useShoppingCart(userId, isAuthLoading);

  const disabled =
    cart.isPending ||
    cart.mergePending ||
    cart.isLoading ||
    cart.isError ||
    isRemoving;

  const checkoutDisabled =
    disabled ||
    !cart.summary ||
    cart.items.length === 0 ||
    cart.summary?.hasUnavailableItems ||
    (cart.isAuthenticated && !cart.summary?.canCheckout);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  async function handleRemove(itemId) {
    if (disabled || actionLock.current) return;

    actionLock.current = true;
    setIsRemoving(true);

    try {
      await cart.removeItem(itemId);
    } finally {
      actionLock.current = false;
      setIsRemoving(false);
    }
  }

  function handleCheckout() {
    if (checkoutDisabled) return;

    if (onCheckout) {
      onClose();

      onCheckout({
        isAuthenticated: cart.isAuthenticated,
      });

      return;
    }

    toast.info("Checkout will be available in the next phase.");
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Shopping cart drawer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-[440px] overflow-hidden border border-outline-variant bg-surface p-0 text-on-surface shadow-xl backdrop:bg-black/40"
    >
      <div className="flex h-full flex-col">
        {}
        <header className="flex items-center justify-between gap-md border-b border-outline-variant p-lg">
          <div className="flex items-center gap-sm">
            <ShoppingBag size={22} />

            <h2 className="font-headline text-title-lg">
              Your Cart ({cart.totalQuantity})
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close cart"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-outline-variant hover:bg-surface-container-low"
          >
            <X size={20} />
          </button>
        </header>

        {}
        <div className="flex-1 overflow-y-auto p-lg">
          {cart.isLoading ? (
            <p role="status" className="text-body-md text-on-surface-variant">Loading cart...</p>
          ) : cart.isError ? (
            <p className="text-error">Unable to load shopping cart.</p>
          ) : cart.items.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag size={30} className="text-on-surface-variant" aria-hidden="true" />
              <p className="font-semibold">Your cart is empty.</p>
              <Link href="/products" onClick={onClose} className="min-h-11 inline-flex items-center rounded-lg bg-primary px-4 font-semibold text-white">Browse products</Link>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-md py-md first:pt-0">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-outline-variant bg-surface-container-low">
                    {item.product?.image ? (
                      <Image
                        src={item.product.image}
                        height={100}
                        width={100}
                        alt={item.product.name}
                        className="object-cover"
                      />
                    ) : (
                      <ImageOff size={24} />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-xs">
                    <div className="flex items-start justify-between gap-xs">
                      <h3 className="font-label text-label-md">
                        {item.product?.name ?? "Unavailable product"}
                      </h3>

                      <button
                        type="button"
                        aria-label="Remove item"
                        disabled={disabled}
                        onClick={() => handleRemove(item.id)}
                        className="text-on-surface-variant hover:text-error disabled:opacity-40"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <p className="text-body-sm text-on-surface-variant">
                      {item.variant?.color || item.variant?.name || "Standard"}{" "}
                      • Qty {item.quantity}
                    </p>

                    <span className="font-label text-label-md tabular-nums">
                      {item.isAvailable
                        ? formatPrice(item.totalPrice)
                        : "Unavailable"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.mergePending && (
            <p className="mt-md text-body-sm text-error">
              Cart merge requires resolution.
            </p>
          )}
        </div>

        {}
        <footer className="flex flex-col gap-sm border-t border-outline-variant bg-background p-lg">
          <div className="flex justify-between text-body-md">
            <span className="text-on-surface-variant">Subtotal</span>

            <span className="font-label tabular-nums">
              {formatPrice(cart.summary?.subtotal ?? 0)}
            </span>
          </div>

          <div className="flex justify-between text-body-md">
            <span className="text-on-surface-variant">Flat Shipping</span>

            <span className="font-label tabular-nums">
              {formatPrice(cart.summary?.shippingCharge ?? 0)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-sm pt-sm">
            <Link
              href="/cart"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded border border-primary bg-surface font-label text-label-lg text-primary"
            >
              View Cart
            </Link>

            <button
              type="button"
              disabled={checkoutDisabled}
              onClick={handleCheckout}
              className="min-h-11 rounded bg-primary font-label text-label-lg text-on-primary disabled:opacity-40"
            >
              Checkout
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
