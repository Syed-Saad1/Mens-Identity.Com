import { api } from "@/lib/api-client";

export const categoryApi = {
  getAll: async (params = {}) => {
    const response = await api.get("/admin/categories", { params });

    return response.data.data;
  },

  getById: async (id) => {
    const response = await api.get(`/admin/categories/${id}`);

    return response.data.data;
  },

  create: async (data) => {
    const response = await api.post("/admin/categories", data);

    return response.data;
  },

  update: async ({ id, data }) => {
    const response = await api.patch(`/admin/categories/${id}`, data);

    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/categories/${id}`);

    return response.data;
  },

  uploadImage: async (file) => {
    const formData = new FormData();

    formData.append("image", file);

    const response = await api.post("/admin/uploads/category", formData, {
      headers: {
        "Content-Type": undefined,
      },
    });

    return response.data;
  },
};
