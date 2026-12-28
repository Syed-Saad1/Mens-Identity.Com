import { api } from "@/lib/api-client";

export const storefrontApi = {
  async subscribeNewsletter(email) {
    const response = await api.post("/newsletter", { email });
    return response.data;
  },

  async confirmNewsletter(token) {
    const response = await api.post("/newsletter/confirm", { token });
    return response.data;
  },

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

  async getBestSellers() {
    const response = await api.get("/products/best-sellers");

    return response.data.data;
  },

  async getProductBySlug(slug) {
    const response = await api.get(`/products/${encodeURIComponent(slug)}`);

    return response.data.data;
  },
};
