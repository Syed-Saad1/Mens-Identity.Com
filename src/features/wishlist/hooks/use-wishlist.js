"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  getWishlistEventName,
  invalidateWishlistSnapshot,
  readWishlist,
  removeWishlistProduct,
  saveWishlistProduct,
} from "../utils/wishlist-storage";

const EMPTY_WISHLIST = [];

export function useWishlist() {
  const subscribe = useCallback((onStoreChange) => {
    const eventName = getWishlistEventName();
    const handleStorage = () => {
      invalidateWishlistSnapshot();
      onStoreChange();
    };
    window.addEventListener(eventName, onStoreChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(eventName, onStoreChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const items = useSyncExternalStore(subscribe, readWishlist, () => EMPTY_WISHLIST);

  const save = useCallback((product, variant) => {
    saveWishlistProduct(product, variant);
  }, []);

  const remove = useCallback((productId) => {
    removeWishlistProduct(productId);
  }, []);

  return { items, save, remove };
}
