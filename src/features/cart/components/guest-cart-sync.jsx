"use client";

import { useEffect, useRef } from "react";

import { useGuestCartMerge } from "../hooks/use-guest-cart-merge";

import { useGuestCartStore } from "../store/guest-cart.store";

export default function GuestCartSync({ userId, isAuthLoading }) {
  const attemptedUser = useRef(null);

  const { mergeGuestCart, hasGuestItems, hasHydrated, mergePending } =
    useGuestCartMerge(userId);

  useEffect(() => {
    if (!useGuestCartStore.persist.hasHydrated()) {
      useGuestCartStore.persist.rehydrate();
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      attemptedUser.current = null;
      return;
    }

    if (
      isAuthLoading ||
      !hasHydrated ||
      !hasGuestItems ||
      mergePending ||
      attemptedUser.current === userId
    ) {
      return;
    }

    attemptedUser.current = userId;

    mergeGuestCart().catch(() => {});
  }, [
    userId,
    isAuthLoading,
    hasHydrated,
    hasGuestItems,
    mergePending,
    mergeGuestCart,
  ]);

  return null;
}
