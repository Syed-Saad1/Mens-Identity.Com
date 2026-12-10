"use client";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { productApi } from "../api/product.api";
import { queryKeys } from "@/constants/query-keys";

export const useProducts = (params = {}) => {
  return useQuery({
    queryKey: queryKeys.products.list(params),

    queryFn: () => productApi.getAll(params),

    placeholderData: keepPreviousData,

    staleTime: 30 * 1000,
  });
};

export const useProduct = (id) => {
  return useQuery({
    queryKey: queryKeys.products.detail(id),

    queryFn: () => productApi.getById(id),

    enabled: Boolean(id),

    staleTime: 30 * 1000,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productApi.create,

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      toast.success(response.message || "Product created successfully");
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create product");
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => productApi.update(id, data),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.id),
      });

      toast.success(response.message || "Product updated successfully");
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update product");
    },
  });
};

export const useUpdateProductStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => productApi.updateStatus(id, status),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.id),
      });

      toast.success(response.message || "Product status updated");
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to update product status",
      );
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productApi.delete,

    onSuccess: (response, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.products.detail(id),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.lists(),
      });

      toast.success(response.message || "Product deleted successfully");
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete product");
    },
  });
};
