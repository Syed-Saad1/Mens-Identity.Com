import { api } from "@/lib/api-client";

export const cartApi = {
  async getCart() {
    const response = await api.get("/cart");

    return response.data.data;
  },

  async addItem(data) {
    const response = await api.post("/cart/items", data);

    return response.data;
  },

  async updateItem(itemId, quantity) {
    const response = await api.patch(`/cart/items/${itemId}`, { quantity });

    return response.data;
  },

  async removeItem(itemId) {
    const response = await api.delete(`/cart/items/${itemId}`);

    return response.data;
  },

  async clearCart() {
    const response = await api.delete("/cart");

    return response.data;
  },

  async mergeCart(items) {
    const response = await api.post("/cart/merge", { items });

    return response.data;
  },
};
