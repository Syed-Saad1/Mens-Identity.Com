"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import {
  useCart,
  useAddToCart,
  useUpdateCartItem,
  useRemoveCartItem,
  useClearCart,
} from "./use-cart";

import { useGuestCartStore } from "../store/guest-cart.store";

import { createGuestCartItem, calculateGuestCart } from "../utils/cart.utils";

export function useShoppingCart(userId, isAuthLoading = false) {
  const isAuthenticated = Boolean(userId);

  const guestItems = useGuestCartStore((state) => state.items);

  const hasHydrated = useGuestCartStore((state) => state.hasHydrated);

  const mergePending = useGuestCartStore((state) => state.mergePending);

  const guestAddItem = useGuestCartStore((state) => state.addItem);

  const guestUpdateItem = useGuestCartStore((state) => state.updateItem);

  const guestRemoveItem = useGuestCartStore((state) => state.removeItem);

  const guestClearCart = useGuestCartStore((state) => state.clearCart);

  useEffect(() => {
    if (!useGuestCartStore.persist.hasHydrated()) {
      useGuestCartStore.persist.rehydrate();
    }
  }, []);

  const cartQuery = useCart(userId);

  const addMutation = useAddToCart(userId);
  const updateMutation = useUpdateCartItem(userId);
  const removeMutation = useRemoveCartItem(userId);
  const clearMutation = useClearCart(userId);

  const cart = isAuthLoading
    ? null
    : isAuthenticated
      ? cartQuery.data
      : hasHydrated
        ? calculateGuestCart(guestItems)
        : null;

  const isLoading =
    isAuthLoading || !hasHydrated || (isAuthenticated && cartQuery.isLoading);

  const isPending =
    mergePending ||
    addMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    clearMutation.isPending;

  function canModifyCart() {
    if (isAuthLoading || !hasHydrated) {
      toast.error("Cart is loading");
      return false;
    }

    if (mergePending) {
      toast.error("Cart merge requires resolution");
      return false;
    }

    return true;
  }

  async function addItem(product, variant, quantity = 1) {
    if (!canModifyCart()) return false;

    if (!variant?.id) {
      toast.error("Please select a product variant");
      return false;
    }

    if (isAuthenticated) {
      try {
        await addMutation.mutateAsync({
          variantId: variant.id,
          quantity,
        });

        return true;
      } catch {
        return false;
      }
    }

    try {
      const item = createGuestCartItem(product, variant, quantity);

      guestAddItem(item);

      toast.success("Item added to cart");

      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  }

  async function updateItem(itemId, quantity) {
    if (!canModifyCart()) return false;

    if (isAuthenticated) {
      try {
        await updateMutation.mutateAsync({
          itemId,
          quantity,
        });

        return true;
      } catch {
        return false;
      }
    }

    try {
      guestUpdateItem(itemId, quantity);

      toast.success("Cart item updated");

      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  }

  async function removeItem(itemId) {
    if (!canModifyCart()) return false;

    if (isAuthenticated) {
      try {
        await removeMutation.mutateAsync(itemId);

        return true;
      } catch {
        return false;
      }
    }

    try {
      guestRemoveItem(itemId);

      toast.success("Item removed from cart");

      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  }

  async function clearCart() {
    if (!canModifyCart()) return false;

    if (isAuthenticated) {
      try {
        await clearMutation.mutateAsync();

        return true;
      } catch {
        return false;
      }
    }

    try {
      guestClearCart();

      toast.success("Cart cleared");

      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  }

  return {
    cart,
    items: cart?.items ?? [],
    summary: cart?.summary ?? null,

    totalQuantity: cart?.summary?.totalQuantity ?? 0,

    isAuthenticated,
    isLoading,
    isPending,
    hasHydrated,
    mergePending,

    isError: isAuthenticated && cartQuery.isError,

    error: isAuthenticated ? cartQuery.error : null,

    addItem,
    updateItem,
    removeItem,
    clearCart,
  };
}
