import { api } from "@/lib/api-client";

export const storefrontApi = {
  async getCategories() {
    const response = await api.get("/categories");

    return response.data.data;
  },

  async getProducts(params = {}) {
    const response = await api.get("/products", {
      params,
    });

    return {
      products: response.data.data,
      pagination: response.data.pagination,
    };
  },

  async getProductBySlug(slug) {
    const response = await api.get(`/products/${encodeURIComponent(slug)}`);

    return response.data.data;
  },
};
