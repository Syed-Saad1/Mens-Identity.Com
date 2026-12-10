import { api } from "@/lib/api-client";

export const productApi = {
  getAll: async (params = {}) => {
    const response = await api.get("/admin/product", {
      params,
    });

    return {
      products: response.data.data,
      pagination: response.data.pagination,
    };
  },

  getById: async (id) => {
    const response = await api.get(`/admin/product/${id}`);

    return response.data.data;
  },

  create: async (data) => {
    const response = await api.post("/admin/product", data);

    return response.data;
  },

  update: async (id, data) => {
    const response = await api.patch(`/admin/product/${id}`, data);

    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/admin/product/${id}/status`, {
      status,
    });

    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/product/${id}`);

    return response.data;
  },
  uploadImage: async (file) => {
    const formData = new FormData();

    formData.append("image", file);

    const response = await api.post("/admin/uploads/product", formData);

    return response.data;
  },
};
