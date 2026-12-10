"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resetAuthCache } from "../utils/auth-cache";
import { authApi } from "../api/auth.api";
import { queryKeys } from "@/constants/query-keys";
export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
  });
}
export function useVerifyEmail() {
  return useMutation({
    mutationFn: authApi.verifyEmail,
  });
}
export function useResendOtp() {
  return useMutation({
    mutationFn: authApi.resendOtp,
  });
}
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,

    onSuccess: async (response) => {
      await resetAuthCache(queryClient, response.data);
    },
  });
}
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,

    queryFn: async () => {
      try {
        return await authApi.me();
      } catch (error) {
        if (error.response?.status === 401) {
          return null;
        }

        throw error;
      }
    },

    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,

    onSuccess: async () => {
      await resetAuthCache(queryClient);
    },
  });
}
export function useForgotPassword() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
  });
}
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.resetPassword,

    onSuccess: async () => {
      await resetAuthCache(queryClient);
    },
  });
}
