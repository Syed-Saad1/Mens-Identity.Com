"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { variantApi } from "../api/variant.api";
import { queryKeys } from "@/constants/query-keys";

export const useVariants = (productId) => {
  return useQuery({
    queryKey: queryKeys.products.variants(productId),

    queryFn: () => variantApi.getAll(productId),

    enabled: Boolean(productId),

    staleTime: 30 * 1000,
  });
};

export const useVariant = (productId, variantId) => {
  return useQuery({
    queryKey: queryKeys.products.variant(productId, variantId),

    queryFn: () => variantApi.getById(productId, variantId),

    enabled: Boolean(productId && variantId),
  });
};

export const useCreateVariant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, data }) => variantApi.create(productId, data),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.productId),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      toast.success(response.message || "Variant created successfully");
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create variant");
    },
  });
};

export const useUpdateVariant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, variantId, data }) =>
      variantApi.update(productId, variantId, data),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.productId),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      toast.success(response.message || "Variant updated successfully");
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update variant");
    },
  });
};

export const useDeleteVariant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, variantId }) =>
      variantApi.delete(productId, variantId),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.productId),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      toast.success(response.message || "Variant deactivated successfully");
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to deactivate variant",
      );
    },
  });
};
