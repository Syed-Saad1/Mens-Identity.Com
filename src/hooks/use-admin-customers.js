"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminCustomerApi } from "@/api/admin-customer.api";
import { queryKeys } from "@/constants/query-keys";

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

export const useAdminCustomers = (adminId, params = {}) =>
  useQuery({
    queryKey: queryKeys.adminCustomers.list(adminId, params),
    queryFn: () => adminCustomerApi.getCustomers(params),
    enabled: Boolean(adminId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

export const useAdminCustomer = (adminId, customerId) =>
  useQuery({
    queryKey: queryKeys.adminCustomers.detail(adminId, customerId),
    queryFn: () => adminCustomerApi.getCustomerById(customerId),
    enabled: Boolean(adminId) && isValidObjectId(customerId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

export const useAdminCustomerOrders = (adminId, customerId, params = {}) =>
  useQuery({
    queryKey: queryKeys.adminCustomers.orders(adminId, customerId, params),
    queryFn: () => adminCustomerApi.getCustomerOrders(customerId, params),
    enabled: Boolean(adminId) && isValidObjectId(customerId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

export const useUpdateCustomerStatus = (adminId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["admin-customer-status", adminId],

    scope: {
      id: `admin-customer-status-${adminId}`,
    },

    mutationFn: ({ customerId, data }) => {
      if (!adminId || !isValidObjectId(customerId)) {
        throw new Error("Invalid customer status request");
      }

      return adminCustomerApi.updateCustomerStatus(customerId, data);
    },

    retry: false,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.adminCustomers.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.adminOrders.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.adminPayments.all,
        }),
      ]);
    },
  });
};
