"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { cartApi } from "../api/cart.api";
import { queryKeys } from "@/constants/query-keys";

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error?.message ||
    fallback
  );
}

export function useCart(userId) {
  return useQuery({
    queryKey: queryKeys.cart.detail(userId),

    queryFn: cartApi.getCart,

    enabled: Boolean(userId),

    staleTime: 0,

    refetchOnWindowFocus: true,

    retry: (failureCount, error) => {
      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        return false;
      }

      return failureCount < 2;
    },
  });
}

function useCartMutation(userId, mutationFn, successMessage, errorMessage) {
  const queryClient = useQueryClient();

  const queryKey = queryKeys.cart.detail(userId);

  return useMutation({
    mutationKey: ["cart", "mutation", userId],

    scope: {
      id: `cart-${userId}`,
    },

    retry: false,

    mutationFn: async (variables) => {
      if (!userId) {
        throw new Error("Authentication required");
      }

      return mutationFn(variables);
    },

    onSuccess: async (response) => {
      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });

      queryClient.setQueryData(queryKey, response.data);

      toast.success(response.message || successMessage);
    },

    onError: (error) => {
      toast.error(getErrorMessage(error, errorMessage));
    },

    onSettled: () => {
      return queryClient.invalidateQueries({
        queryKey,
        exact: true,
      });
    },
  });
}

export function useAddToCart(userId) {
  return useCartMutation(
    userId,
    (data) => cartApi.addItem(data),
    "Item added to cart",
    "Unable to add item to cart",
  );
}

export function useUpdateCartItem(userId) {
  return useCartMutation(
    userId,
    ({ itemId, quantity }) => cartApi.updateItem(itemId, quantity),
    "Cart item updated",
    "Unable to update cart item",
  );
}

export function useRemoveCartItem(userId) {
  return useCartMutation(
    userId,
    (itemId) => cartApi.removeItem(itemId),
    "Item removed from cart",
    "Unable to remove cart item",
  );
}

export function useClearCart(userId) {
  return useCartMutation(
    userId,
    () => cartApi.clearCart(),
    "Cart cleared successfully",
    "Unable to clear cart",
  );
}

export function useMergeCart(userId) {
  return useCartMutation(
    userId,
    (items) => cartApi.mergeCart(items),
    "Guest cart merged successfully",
    "Unable to merge guest cart",
  );
}
