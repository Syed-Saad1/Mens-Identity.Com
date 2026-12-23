import { api } from "@/lib/api-client";

export const adminAnalyticsApi = {
  getDashboard: async (params = {}) => {
    const response = await api.get("/admin/analytics/dashboard", {
      params,
    });

    return response.data.data;
  },

  getSalesAnalytics: async (params = {}) => {
    const response = await api.get("/admin/analytics/sales", { params });

    return response.data.data;
  },
};
