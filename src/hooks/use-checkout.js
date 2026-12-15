"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { checkoutApi } from "@/api/checkout.api";

export function useCheckoutPreview() {
  return useMutation({
    mutationFn: (data) => checkoutApi.preview(data),

    retry: false,

    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Unable to generate checkout preview",
      );
    },
  });
}
