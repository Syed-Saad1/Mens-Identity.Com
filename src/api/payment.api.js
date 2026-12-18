import { apiClient } from "@/lib/api-client";

export const paymentApi = {
  async createCheckoutSession(orderId) {
    const response = await apiClient.post(
      "/payments/stripe/checkout",
      { orderId },
      { timeout: 60000 },
    );

    return response.data.data;
  },
};
