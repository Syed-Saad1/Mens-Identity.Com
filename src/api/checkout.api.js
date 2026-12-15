import { api } from "@/lib/api-client";

export const checkoutApi = {
  async preview(data) {
    const response = await api.post("/checkout/preview", data);

    return response.data.data;
  },
};
