"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { storefrontApi } from "../api/storefront.api";
import { queryKeys } from "@/constants/query-keys";

export function usePublicCategories() {
  return useQuery({
    queryKey: queryKeys.storefront.categories(),

    queryFn: storefrontApi.getCategories,

    staleTime: 5 * 60 * 1000,
  });
}
export function usePublicProducts(params = {}) {
  return useQuery({
    queryKey: queryKeys.storefront.productList(params),

    queryFn: () => storefrontApi.getProducts(params),

    placeholderData: keepPreviousData,

    staleTime: 60 * 1000,
  });
}
export function useBestSellers() {
  return useQuery({
    queryKey: queryKeys.storefront.bestSellers(),

    queryFn: storefrontApi.getBestSellers,

    staleTime: 60 * 1000,
  });
}

export function usePublicProduct(slug) {
  return useQuery({
    queryKey: queryKeys.storefront.productDetail(slug),

    queryFn: () => storefrontApi.getProductBySlug(slug),

    enabled: Boolean(slug),

    staleTime: 60 * 1000,
  });
}
