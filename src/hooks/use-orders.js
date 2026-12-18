"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { orderApi } from "@/api/order.api";
import { queryKeys } from "@/constants/query-keys";

export function usePlaceOrder(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => orderApi.placeOrder(data),

    retry: false,

    scope: {
      id: `place-order-${userId}`,
    },

    onSuccess: async (order) => {
      queryClient.setQueryData(
        queryKeys.orders.detail(userId, order.id),
        order,
      );

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.cart.detail(userId),
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders", userId],
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.storefront.all,
        }),
      ]);

      toast.success("Order placed successfully");
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.message ||
          "Unable to confirm order. Please retry safely.",
      );
    },
  });
}
export function useOrders(userId, params = {}) {
  return useQuery({
    queryKey: queryKeys.orders.list(userId, params),

    queryFn: () => orderApi.getOrders(params),

    enabled: Boolean(userId),

    staleTime: 0,

    refetchOnWindowFocus: true,
  });
}
export function useOrder(userId, id, options = {}) {
  return useQuery({
    queryKey: queryKeys.orders.detail(userId, id),

    queryFn: () => orderApi.getOrderById(id),

    enabled: Boolean(userId && id),

    staleTime: 0,

    refetchOnWindowFocus: true,

    refetchInterval: options.refetchInterval ?? false,
  });
}
export function useOrderTracking(userId, id) {
  return useQuery({
    queryKey: queryKeys.orders.tracking(userId, id),

    queryFn: () => orderApi.getOrderTracking(id),

    enabled: Boolean(userId && id),

    staleTime: 0,

    refetchOnWindowFocus: true,

    refetchInterval: 30000,
  });
}
