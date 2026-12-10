import "server-only";

import { prisma } from "@/lib/prisma";

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  image: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,

  _count: {
    select: {
      products: true,
    },
  },
};

export const categoryRepository = {
  create(data) {
    return prisma.category.create({
      data,
      select: categorySelect,
    });
  },

  findMany({ skip, take, where = {} } = {}) {
    return prisma.category.findMany({
      where,
      skip,
      take,
      select: categorySelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  },

  findById(id) {
    return prisma.category.findUnique({
      where: { id },
      select: categorySelect,
    });
  },

  findBySlug(slug) {
    return prisma.category.findUnique({
      where: { slug },
      select: categorySelect,
    });
  },

  update(id, data) {
    return prisma.category.update({
      where: { id },
      data,
      select: categorySelect,
    });
  },

  delete(id, db = prisma) {
    return db.category.delete({
      where: { id },
    });
  },

  count(where = {}) {
    return prisma.category.count({
      where,
    });
  },

  countProducts(categoryId, db = prisma) {
    return db.product.count({
      where: { categoryId },
    });
  },
};
