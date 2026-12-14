"use client";

import { useMergeCart } from "./use-cart";

import { useGuestCartStore } from "../store/guest-cart.store";

export function useGuestCartMerge(userId) {
  const mergeCart = useMergeCart(userId);

  const items = useGuestCartStore((state) => state.items);

  const mergePending = useGuestCartStore((state) => state.mergePending);

  const hasHydrated = useGuestCartStore((state) => state.hasHydrated);

  async function mergeGuestCart() {
    const store = useGuestCartStore.getState();

    if (
      !userId ||
      !store.hasHydrated ||
      store.items.length === 0 ||
      store.mergePending
    ) {
      return false;
    }

    store.setMergePending(true);

    const payload = store.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }));

    try {
      await mergeCart.mutateAsync(payload);

      useGuestCartStore.getState().completeMerge();

      return true;
    } catch (error) {
      const status = error?.response?.status;

      if ([400, 401, 403, 404, 409].includes(status)) {
        useGuestCartStore.getState().setMergePending(false);
      }

      throw error;
    }
  }

  return {
    mergeGuestCart,
    hasGuestItems: items.length > 0,
    isMerging: mergeCart.isPending,
    mergePending,
    hasHydrated,
    isError: mergeCart.isError,
    error: mergeCart.error,
  };
}
