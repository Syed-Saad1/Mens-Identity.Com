import { api } from "@/lib/api-client";

export const paymentApi = {
  async createCheckoutSession(orderId) {
    const response = await api?.post(
      "/payments/stripe/checkout",
      { orderId },
      { timeout: 60000 },
    );

    return response.data.data;
  },
};
