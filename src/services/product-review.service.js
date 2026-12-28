import "server-only";
import { productService } from "@/services/product.service";
import { productReviewRepository as repository } from "@/repositories/product-review.repository";
import { ApiError } from "@/utils/api/api-error";
import { summarizeProductReviews } from "@/utils/product-review-summary";

const pageSize = 10;
function missingReview() {
  return new ApiError({ status: 404, code: "REVIEW_NOT_FOUND", message: "Review not found." });
}

export const productReviewService = {
  async list(slug, page) {
    const product = await productService.getPublicProductBySlug(slug);
    const [items, groups, total] = await Promise.all([
      repository.list(product.id, (page - 1) * pageSize, pageSize),
      repository.summary(product.id),
      repository.count(product.id),
    ]);
    return {
      items: items.map(({ user, ...review }) => ({
        ...review, author: user?.name?.trim().split(/\s+/)[0] || "Customer",
      })),
      summary: summarizeProductReviews(groups),
      pagination: { page, total, totalPages: Math.ceil(total / pageSize) },
    };
  },
  async mine(slug, userId) {
    const product = await productService.getPublicProductBySlug(slug);
    return repository.mine(product.id, userId);
  },
  async create(slug, userId, data) {
    const product = await productService.getPublicProductBySlug(slug);
    return repository.create(product.id, userId, data);
  },
  async update(slug, userId, data) {
    const product = await productService.getPublicProductBySlug(slug);
    const result = await repository.updateOwn(product.id, userId, data);
    if (!result.count) throw missingReview();
    return repository.mine(product.id, userId);
  },
  async remove(slug, userId) {
    const product = await productService.getPublicProductBySlug(slug);
    const result = await repository.deleteOwn(product.id, userId);
    if (!result.count) throw missingReview();
  },
  async moderationList(status, page) {
    const [items, total] = await Promise.all([
      repository.listForModeration(status, (page - 1) * pageSize, pageSize), repository.moderationCount(status),
    ]);
    return { items, pagination: { page, total, totalPages: Math.ceil(total / pageSize) } };
  },
  async moderate(id, data) {
    if (data.status === data.currentStatus) {
      throw new ApiError({ status: 400, code: "INVALID_REVIEW_STATUS", message: "Review already has this status." });
    }
    const result = await repository.moderate(id, data.status, data.currentStatus, data.updatedAt);
    if (!result.count) throw new ApiError({
      status: 409, code: "REVIEW_CHANGED", message: "This review has changed. Refresh the queue and try again.",
    });
  },
};
