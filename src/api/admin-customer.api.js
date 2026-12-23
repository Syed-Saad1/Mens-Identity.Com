import { api } from "@/lib/api-client";

export const adminCustomerApi = {
  getCustomers: async (params = {}) => {
    const response = await api.get("/admin/customers", { params });

    return response.data.data;
  },
  getCustomerById: async (id) => {
    const response = await api.get(`/admin/customers/${id}`);

    return response.data.data;
  },
  getCustomerOrders: async (id, params = {}) => {
    const response = await api.get(`/admin/customers/${id}/orders`, {
      params,
    });

    return response.data.data;
  },
  updateCustomerStatus: async (id, data) => {
    const response = await apiClient.patch(
      `/admin/customers/${id}/status`,
      data,
    );

    return response.data.data;
  },
};
