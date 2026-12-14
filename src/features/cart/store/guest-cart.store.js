"use client";

import { create } from "zustand";

import { persist, createJSONStorage } from "zustand/middleware";

import {
  MAX_CART_ITEM_QUANTITY,
  MAX_CART_ITEMS,
} from "@/constants/cart.constants";

export const useGuestCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      mergePending: false,

      setHasHydrated(value) {
        set({ hasHydrated: value });
      },

      setMergePending(value) {
        set({ mergePending: value });
      },

      addItem(item) {
        const { items, mergePending } = get();

        if (mergePending) {
          throw new Error("Cart merge is pending");
        }

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
          throw new Error("Invalid quantity");
        }

        const existingItem = items.find(
          (current) => current.variantId === item.variantId,
        );

        const finalQuantity = (existingItem?.quantity ?? 0) + item.quantity;

        if (finalQuantity > MAX_CART_ITEM_QUANTITY) {
          throw new Error("Maximum quantity exceeded");
        }

        if (finalQuantity > item.variant.stock) {
          throw new Error("Insufficient stock");
        }

        if (existingItem) {
          set({
            items: items.map((current) =>
              current.variantId === item.variantId
                ? {
                    ...item,
                    quantity: finalQuantity,
                  }
                : current,
            ),
          });

          return;
        }

        if (items.length >= MAX_CART_ITEMS) {
          throw new Error("Cart item limit reached");
        }

        set({
          items: [...items, item],
        });
      },

      updateItem(variantId, quantity) {
        const { items, mergePending } = get();

        if (mergePending) {
          throw new Error("Cart merge is pending");
        }

        const item = items.find((current) => current.variantId === variantId);

        if (!item) {
          throw new Error("Cart item not found");
        }

        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > MAX_CART_ITEM_QUANTITY
        ) {
          throw new Error("Invalid quantity");
        }

        if (quantity > item.variant.stock) {
          throw new Error("Insufficient stock");
        }

        set({
          items: items.map((current) =>
            current.variantId === variantId
              ? { ...current, quantity }
              : current,
          ),
        });
      },

      removeItem(variantId) {
        if (get().mergePending) {
          throw new Error("Cart merge is pending");
        }

        set({
          items: get().items.filter((item) => item.variantId !== variantId),
        });
      },

      clearCart() {
        if (get().mergePending) {
          throw new Error("Cart merge is pending");
        }

        set({ items: [] });
      },

      completeMerge() {
        set({
          items: [],
          mergePending: false,
        });
      },
    }),

    {
      name: "product-guest-cart",

      storage: createJSONStorage(() => localStorage),

      skipHydration: true,

      partialize: (state) => ({
        items: state.items,
        mergePending: state.mergePending,
      }),

      onRehydrateStorage: () => (state, error) => {
        if (!error) {
          state?.setHasHydrated(true);
        }
      },
    },
  ),
);
