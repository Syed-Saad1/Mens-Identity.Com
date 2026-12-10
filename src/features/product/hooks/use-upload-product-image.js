"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { productApi } from "../api/product.api";

export const useUploadProductImage = () => {
  return useMutation({
    mutationFn: productApi.uploadImage,

    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to upload product image",
      );
    },
  });
};
