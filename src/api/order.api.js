import { api } from "@/lib/api-client";

export const orderApi = {
  async placeOrder(data) {
    const response = await api.post("/orders", data);
    return response.data.data;
  },

  async getOrders(params = {}) {
    const response = await api.get("/orders", {
      params,
    });

    return response.data.data;
  },

  async getOrderById(id) {
    const response = await api.get(`/orders/${id}`);
    return response.data.data;
  },

  async synchronizePayment(id) {
    const response = await api.post(`/orders/${id}/payment/sync`);
    return response.data.data;
  },

  async getOrderTracking(id) {
    const response = await api.get(`/orders/${id}/tracking`);

    return response.data.data;
  },
};
