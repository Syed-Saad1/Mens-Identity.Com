import { api } from "@/lib/api-client";

export const adminPaymentApi = {
  async getPayments(params = {}) {
    const response = await api.get("/admin/payments", {
      params,
    });

    return response.data.data;
  },

  async getPaymentById(id) {
    const response = await api.get(`/admin/payments/${id}`);

    return response.data.data;
  },
};
