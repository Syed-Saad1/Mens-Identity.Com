import "server-only";
import { prisma } from "@/lib/prisma";

const ownFields = { id: true, rating: true, comment: true, status: true, updatedAt: true };
const publicFields = {
  id: true, rating: true, comment: true, createdAt: true,
  user: { select: { name: true } },
};

export const productReviewRepository = {
  list(productId, skip, take) {
    return prisma.productReview.findMany({
      where: { productId, status: "APPROVED" }, select: publicFields,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip, take,
    });
  },
  summary(productId) {
    return prisma.productReview.groupBy({
      by: ["rating"], where: { productId, status: "APPROVED" }, _count: { _all: true },
    });
  },
  count(productId) {
    return prisma.productReview.count({ where: { productId, status: "APPROVED" } });
  },
  mine(productId, userId) {
    return prisma.productReview.findUnique({
      where: { productId_userId: { productId, userId } }, select: ownFields,
    });
  },
  create(productId, userId, data) {
    return prisma.productReview.create({
      data: { productId, userId, ...data, status: "PENDING" }, select: ownFields,
    });
  },
  updateOwn(productId, userId, data) {
    return prisma.productReview.updateMany({
      where: { productId, userId }, data: { ...data, status: "PENDING" },
    });
  },
  deleteOwn(productId, userId) {
    return prisma.productReview.deleteMany({ where: { productId, userId } });
  },
  listForModeration(status, skip, take) {
    return prisma.productReview.findMany({
      where: { status }, skip, take,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true, rating: true, comment: true, status: true, updatedAt: true, createdAt: true,
        product: { select: { name: true, slug: true } },
        user: { select: { name: true } },
      },
    });
  },
  moderationCount(status) {
    return prisma.productReview.count({ where: { status } });
  },
  moderate(id, status, currentStatus, updatedAt) {
    return prisma.productReview.updateMany({
      where: { id, status: currentStatus, updatedAt: new Date(updatedAt) }, data: { status },
    });
  },
};
