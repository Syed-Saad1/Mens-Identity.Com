import { api } from "@/lib/api-client";

const path = (slug) => `/products/${encodeURIComponent(slug)}/reviews`;
export const productReviewsApi = {
  async list(slug, page) { return (await api.get(path(slug), { params: { page } })).data.data; },
  async mine(slug) { return (await api.get(`${path(slug)}/mine`)).data.data; },
  async create(slug, data) { return (await api.post(path(slug), data)).data.data; },
  async update(slug, data) { return (await api.patch(path(slug), data)).data.data; },
  async remove(slug) { return (await api.delete(path(slug))).data.data; },
  async moderationList(status, page) { return (await api.get("/admin/reviews", { params: { status, page } })).data.data; },
  async moderate(id, data) { return (await api.patch(`/admin/reviews/${id}`, data)).data.data; },
};
