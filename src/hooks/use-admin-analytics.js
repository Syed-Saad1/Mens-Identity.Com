"use client";

import { useQuery } from "@tanstack/react-query";

import { adminAnalyticsApi } from "@/api/admin-analytics.api";

import { queryKeys } from "@/constants/query-keys";

export const useAdminDashboard = (adminId, params = {}) => {
  return useQuery({
    queryKey: queryKeys.adminAnalytics.dashboard(adminId, params),

    queryFn: () => adminAnalyticsApi.getDashboard(params),

    enabled: Boolean(adminId),

    staleTime: 30 * 1000,

    refetchOnWindowFocus: true,
  });
};

export const useAdminSalesAnalytics = (adminId, params = {}) => {
  return useQuery({
    queryKey: queryKeys.adminAnalytics.sales(adminId, params),

    queryFn: () => adminAnalyticsApi.getSalesAnalytics(params),

    enabled: Boolean(adminId),

    staleTime: 60 * 1000,

    refetchOnWindowFocus: true,
  });
};
