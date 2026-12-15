"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { addressApi } from "@/api/address.api";
import { queryKeys } from "@/constants/query-keys";

async function invalidateAddressQueries(queryClient, userId) {
  await queryClient.invalidateQueries({
    queryKey: ["addresses", userId],
  });
}

function handleAddressError(error) {
  toast.error(error.response?.data?.message || "Something went wrong");
}

export function useAddresses(userId) {
  return useQuery({
    queryKey: queryKeys.addresses.lists(userId),
    queryFn: () => addressApi.getAddresses(),
    enabled: Boolean(userId),
    staleTime: 0,
  });
}

export function useAddress(userId, id) {
  return useQuery({
    queryKey: queryKeys.addresses.detail(userId, id),
    queryFn: () => addressApi.getAddress(id),
    enabled: Boolean(userId && id),
    staleTime: 0,
  });
}

export function useCreateAddress(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => addressApi.createAddress(data),

    retry: false,

    onSuccess: async () => {
      await invalidateAddressQueries(queryClient, userId);

      toast.success("Address created successfully");
    },

    onError: handleAddressError,
  });
}

export function useUpdateAddress(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => addressApi.updateAddress(id, data),

    retry: false,

    onSuccess: async () => {
      await invalidateAddressQueries(queryClient, userId);

      toast.success("Address updated successfully");
    },

    onError: handleAddressError,
  });
}

export function useDeleteAddress(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => addressApi.deleteAddress(id),

    retry: false,

    onSuccess: async (_, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.addresses.detail(userId, id),
        exact: true,
      });

      await invalidateAddressQueries(queryClient, userId);

      toast.success("Address deleted successfully");
    },

    onError: handleAddressError,
  });
}

export function useSetDefaultAddress(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => addressApi.setDefaultAddress(id),

    retry: false,

    onSuccess: async () => {
      await invalidateAddressQueries(queryClient, userId);

      toast.success("Default address updated");
    },

    onError: handleAddressError,
  });
}
