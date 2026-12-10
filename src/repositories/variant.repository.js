import { prisma } from "@/lib/prisma";

export const variantRepository = {
  create: (data) => {
    return prisma.productVariant.create({
      data,
    });
  },

  findById: (id) => {
    return prisma.productVariant.findUnique({
      where: { id },
    });
  },

  findBySku: (sku) => {
    return prisma.productVariant.findUnique({
      where: { sku },
    });
  },

  findByProductId: (productId) => {
    return prisma.productVariant.findMany({
      where: { productId },
      orderBy: {
        createdAt: "asc",
      },
    });
  },

  findByOptionKey: (productId, optionKey) => {
    return prisma.productVariant.findUnique({
      where: {
        productId_optionKey: {
          productId,
          optionKey,
        },
      },
    });
  },

  update: (id, data) => {
    return prisma.productVariant.update({
      where: { id },
      data,
    });
  },

  deactivate: (id) => {
    return prisma.productVariant.update({
      where: { id },
      data: {
        isActive: false,
      },
    });
  },

  count: (where = {}) => {
    return prisma.productVariant.count({ where });
  },
};
