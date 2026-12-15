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

    onSuccess: async (response, variables) => {
      await invalidateVariantQueries(queryClient, variables.productId);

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

    retry: false,

    onSuccess: async (response, variables) => {
      await invalidateVariantQueries(
        queryClient,
        variables.productId,
        variables.variantId,
      );

      toast.success(response.message || "Variant updated successfully");
    },

    onError: async (error, variables) => {
      const response = error.response?.data;

      const errorCode = response?.code ?? response?.error?.code;

      if (errorCode === "STOCK_VERSION_CONFLICT") {
        await invalidateVariantQueries(
          queryClient,
          variables.productId,
          variables.variantId,
        );

        toast.error(
          "Stock has changed. Cancel and reopen the edit form to review the latest inventory.",
        );

        return;
      }

      toast.error(response?.message || "Failed to update variant");
    },
  });
};

export const useDeleteVariant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, variantId }) =>
      variantApi.delete(productId, variantId),

    onSuccess: async (response, variables) => {
      await invalidateVariantQueries(
        queryClient,
        variables.productId,
        variables.variantId,
      );

      toast.success(response.message || "Variant deactivated successfully");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to deactivate variant",
      );
    },
  });
};
function invalidateVariantQueries(queryClient, productId, variantId) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.products.detail(productId),
    }),

    queryClient.invalidateQueries({
      queryKey: queryKeys.products.lists(),
    }),

    queryClient.invalidateQueries({
      queryKey: queryKeys.products.variants(productId),
    }),

    ...(variantId
      ? [
          queryClient.invalidateQueries({
            queryKey: queryKeys.products.variant(productId, variantId),
          }),
        ]
      : []),
  ]);
}
