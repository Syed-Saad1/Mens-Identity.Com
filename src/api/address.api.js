import { api } from "@/lib/api-client";
export const addressApi = {
  async getAddresses() {
    const response = await api.get("/addresses");
    return response.data.data;
  },

  async getAddress(id) {
    const response = await api.get(`/addresses/${id}`);
    return response.data.data;
  },

  async createAddress(data) {
    const response = await api.post("/addresses", data);
    return response.data.data;
  },

  async updateAddress(id, data) {
    const response = await api.patch(`/addresses/${id}`, data);

    return response.data.data;
  },

  async deleteAddress(id) {
    const response = await api.delete(`/addresses/${id}`);
    return response.data;
  },

  async setDefaultAddress(id) {
    const response = await api.patch(`/addresses/${id}/default`);

    return response.data.data;
  },
};
