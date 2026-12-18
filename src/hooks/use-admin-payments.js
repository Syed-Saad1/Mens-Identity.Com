"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/query-keys";
import { adminPaymentApi } from "@/api/admin-payment.api";

export function useAdminPayments(adminId, params = {}) {
  return useQuery({
    queryKey: queryKeys.adminPayments.list(adminId, params),

    queryFn: () => adminPaymentApi.getPayments(params),

    enabled: Boolean(adminId),

    staleTime: 0,

    refetchOnWindowFocus: true,
  });
}

export function useAdminPayment(adminId, id) {
  return useQuery({
    queryKey: queryKeys.adminPayments.detail(adminId, id),

    queryFn: () => adminPaymentApi.getPaymentById(id),

    enabled: Boolean(adminId && /^[a-fA-F0-9]{24}$/.test(id ?? "")),

    staleTime: 0,

    refetchOnWindowFocus: true,
  });
}
