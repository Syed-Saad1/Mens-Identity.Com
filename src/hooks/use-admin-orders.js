"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminOrderApi } from "@/api/admin-order.api";
import { queryKeys } from "@/constants/query-keys";

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

export const useAdminOrders = (adminId, params = {}) => {
  return useQuery({
    queryKey: queryKeys.adminOrders.list(adminId, params),
    queryFn: () => adminOrderApi.getOrders(params),
    enabled: Boolean(adminId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useAdminOrder = (adminId, orderId) => {
  return useQuery({
    queryKey: queryKeys.adminOrders.detail(adminId, orderId),
    queryFn: () => adminOrderApi.getOrderById(orderId),
    enabled: Boolean(adminId) && isValidObjectId(orderId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

const useAdminOrderMutation = (
  adminId,
  mutationFn,
  { paymentChanged = false, inventoryChanged = false } = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin-order-mutation", adminId],

    scope: {
      id: `admin-order-mutation-${adminId}`,
    },
    mutationFn: ({ orderId, data }) => {
      if (!adminId || !isValidObjectId(orderId)) {
        throw new Error("Invalid admin or order information");
      }

      return mutationFn(orderId, data);
    },

    retry: false,

    onSuccess: async (_, { orderId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.adminCustomers.all,
      });
      const invalidations = [
        queryClient.invalidateQueries({
          queryKey: queryKeys.adminOrders.lists(adminId),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.adminOrders.detail(adminId, orderId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.adminAnalytics.all,
        }),
      ];

      if (paymentChanged) {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: queryKeys.adminPayments.all,
          }),
        );
      }

      if (inventoryChanged) {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: ["admin-products"],
          }),

          queryClient.invalidateQueries({
            queryKey: ["products"],
          }),
        );
      }

      await Promise.all(invalidations);
    },
  });
};

export const useUpdateOrderStatus = (adminId) =>
  useAdminOrderMutation(adminId, adminOrderApi.updateOrderStatus);

export const useUpdateOrderTracking = (adminId) =>
  useAdminOrderMutation(adminId, adminOrderApi.updateOrderTracking);

export const useCancelOrder = (adminId) =>
  useAdminOrderMutation(adminId, adminOrderApi.cancelOrder, {
    paymentChanged: true,
    inventoryChanged: true,
  });

export const useCollectCodPayment = (adminId) =>
  useAdminOrderMutation(adminId, adminOrderApi.collectCodPayment, {
    paymentChanged: true,
  });
