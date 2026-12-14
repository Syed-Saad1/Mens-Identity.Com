import "server-only";

import { prisma } from "@/lib/prisma";

export const variantRepository = {
  create: (data, db = prisma) => {
    return db.productVariant.create({
      data,
    });
  },

  findById: (id, db = prisma) => {
    return db.productVariant.findUnique({
      where: { id },
    });
  },

  findBySku: (sku, db = prisma) => {
    return db.productVariant.findUnique({
      where: { sku },
    });
  },

  findByProductId: (productId, db = prisma) => {
    return db.productVariant.findMany({
      where: { productId },

      orderBy: {
        createdAt: "asc",
      },
    });
  },

  findByOptionKey: (productId, optionKey, db = prisma) => {
    return db.productVariant.findUnique({
      where: {
        productId_optionKey: {
          productId,
          optionKey,
        },
      },
    });
  },

  update: (id, data, db = prisma) => {
    return db.productVariant.update({
      where: { id },
      data,
    });
  },

  deactivate: (id, db = prisma) => {
    return db.productVariant.update({
      where: { id },

      data: {
        isActive: false,
      },
    });
  },

  count: (where = {}, db = prisma) => {
    return db.productVariant.count({
      where,
    });
  },

  findForCart(variantId, db = prisma) {
    return db.productVariant.findUnique({
      where: {
        id: variantId,
      },

      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });
  },

  async deductStock(item, db = prisma) {
    const expectedDiscountPrice = item.unitPrice - item.discountPerUnit;

    return db.productVariant.updateMany({
      where: {
        id: item.variantId,
        isActive: true,
        price: item.unitPrice,

        ...(item.discountPerUnit > 0
          ? {
              discountPrice: expectedDiscountPrice,
            }
          : {
              OR: [
                { discountPrice: null },
                { discountPrice: { isSet: false } },
              ],
            }),

        stock: {
          gte: item.quantity,
        },
      },

      data: {
        stock: {
          decrement: item.quantity,
        },
      },
    });
  },

  async restoreStock(variantId, quantity, db = prisma) {
    return db.productVariant.updateMany({
      where: {
        id: variantId,

        stock: {
          lte: 2147483647 - quantity,
        },
      },

      data: {
        stock: {
          increment: quantity,
        },
      },
    });
  },
};
