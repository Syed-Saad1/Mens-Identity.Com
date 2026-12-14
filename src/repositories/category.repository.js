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
  create(data, db = prisma) {
    return db.category.create({
      data,
      select: categorySelect,
    });
  },

  findMany({ skip, take, where = {} } = {}, db = prisma) {
    return db.category.findMany({
      where,
      skip,
      take,
      select: categorySelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  },

  findById(id, db = prisma) {
    return db.category.findUnique({
      where: { id },
      select: categorySelect,
    });
  },

  findBySlug(slug, db = prisma) {
    return db.category.findUnique({
      where: { slug },
      select: categorySelect,
    });
  },

  update(id, data, db = prisma) {
    return db.category.update({
      where: { id },
      data,
      select: categorySelect,
    });
  },

  count(where = {}, db = prisma) {
    return db.category.count({
      where,
    });
  },
  async findPublicCategories() {
    return prisma.category.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
      },
      orderBy: {
        name: "asc",
      },
    });
  },

  delete(id, db = prisma) {
    return db.category.delete({
      where: { id },
    });
  },

  countProducts(categoryId, db = prisma) {
    return db.product.count({
      where: { categoryId },
    });
  },

  async getPublicProducts(query) {
    const { page = 1, limit = 12 } = query;

    const { products, total } =
      await productRepository.findPublicProductsAdvanced(query);

    const totalPages = Math.ceil(total / limit);

    return {
      products,

      pagination: {
        page,
        limit,
        total,
        totalPages,

        hasNextPage: page < totalPages,

        hasPreviousPage: page > 1,
      },
    };
  },
};
