"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { categoryApi } from "../api/category.api";
import { queryKeys } from "@/constants/query-keys";

export function useCategories(filters = {}) {
  return useQuery({
    queryKey: queryKeys.categories.list(filters),

    queryFn: () => categoryApi.getAll(filters),
  });
}

export function useCategory(id) {
  return useQuery({
    queryKey: queryKeys.categories.detail(id),

    queryFn: () => categoryApi.getById(id),

    enabled: Boolean(id),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryApi.create,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryApi.update,

    onSuccess: async (response, variables) => {
      queryClient.setQueryData(
        queryKeys.categories.detail(variables.id),
        response.data,
      );

      await queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryApi.delete,

    onSuccess: async (_, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.categories.detail(id),
        exact: true,
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}

export function useUploadCategoryImage() {
  return useMutation({
    mutationFn: categoryApi.uploadImage,
  });
}
