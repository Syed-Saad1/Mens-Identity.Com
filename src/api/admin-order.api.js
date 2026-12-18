import { api } from "@/lib/api-client";

export const adminOrderApi = {
  getOrders: async (params = {}) => {
    const response = await api.get("/admin/orders", {
      params,
    });

    return response.data.data;
  },

  getOrderById: async (id) => {
    const response = await api.get(`/admin/orders/${id}`);

    return response.data.data;
  },

  updateOrderStatus: async (id, data) => {
    const response = await api.patch(`/admin/orders/${id}/status`, data);

    return response.data.data;
  },

  updateOrderTracking: async (id, data) => {
    const response = await api.patch(`/admin/orders/${id}/tracking`, data);

    return response.data.data;
  },

  cancelOrder: async (id, data) => {
    const response = await api.post(`/admin/orders/${id}/cancel`, data);

    return response.data.data;
  },

  collectCodPayment: async (id, data) => {
    const response = await api.post(
      `/admin/orders/${id}/collect-payment`,
      data,
    );

    return response.data.data;
  },
};
