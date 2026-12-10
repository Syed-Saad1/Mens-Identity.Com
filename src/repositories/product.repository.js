import { prisma } from "@/lib/prisma";

const notDeleted = {
  OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
};

export const productRepository = {
  create: (data) =>
    prisma.product.create({
      data,
      include: {
        variants: true,
        category: true,
      },
    }),

  findMany: (options = {}) => prisma.product.findMany(options),

  findById: (id) =>
    prisma.product.findFirst({
      where: {
        id,
        ...notDeleted,
      },
      include: {
        category: true,
        variants: true,
      },
    }),

  findBySlug: (slug) =>
    prisma.product.findUnique({
      where: {
        slug,
      },
    }),

  update: (id, data) =>
    prisma.product.update({
      where: {
        id,
        ...notDeleted,
      },
      data,
      include: {
        category: true,
        variants: true,
      },
    }),

  softDelete: (id) =>
    prisma.product.update({
      where: {
        id,
        ...notDeleted,
      },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        isFeatured: false,
      },
    }),

  count: (where = {}) =>
    prisma.product.count({
      where,
    }),
};
