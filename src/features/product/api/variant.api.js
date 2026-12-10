import { api } from "@/lib/api-client";

export const variantApi = {
  getAll: async (productId) => {
    const response = await api.get(`/admin/product/${productId}/variants`);

    return response.data.data;
  },

  getById: async (productId, variantId) => {
    const response = await api.get(
      `/admin/product/${productId}/variants/${variantId}`,
    );

    return response.data.data;
  },

  create: async (productId, data) => {
    const response = await api.post(
      `/admin/product/${productId}/variants`,
      data,
    );

    return response.data;
  },

  update: async (productId, variantId, data) => {
    const response = await api.patch(
      `/admin/product/${productId}/variants/${variantId}`,
      data,
    );

    return response.data;
  },

  delete: async (productId, variantId) => {
    const response = await api.delete(
      `/admin/product/${productId}/variants/${variantId}`,
    );

    return response.data;
  },
};
