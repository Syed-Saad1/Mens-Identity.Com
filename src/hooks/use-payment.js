import { paymentApi } from "@/api/payment.api";
import { useMutation } from "@tanstack/react-query";

export function useCreateCheckoutSession(userId) {
  return useMutation({
    mutationKey: ["payments", userId, "stripe", "checkout"],

    mutationFn: (orderId) => paymentApi.createCheckoutSession(orderId),

    retry: false,

    scope: {
      id: `stripe-checkout-${userId}`,
    },
  });
}
