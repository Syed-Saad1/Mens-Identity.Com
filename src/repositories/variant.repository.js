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
    const protectedFields = ["stock", "stockVersion", "expectedStockVersion"];

    if (protectedFields.some((field) => Object.hasOwn(data, field))) {
      throw new Error("Stock must be modified through inventory methods");
    }

    return db.productVariant.update({
      where: { id },
      data,
    });
  },

  async updateStock(variantId, stock, expectedStockVersion, db = prisma) {
    return db.productVariant.updateMany({
      where: {
        id: variantId,

        stockVersion: {
          equals: expectedStockVersion,
          lt: 2147483647,
        },
      },

      data: {
        stock,

        stockVersion: {
          increment: 1,
        },
      },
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

        stockVersion: {
          lt: 2147483647,
        },
      },

      data: {
        stock: {
          decrement: item.quantity,
        },

        stockVersion: {
          increment: 1,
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

        stockVersion: {
          lt: 2147483647,
        },
      },

      data: {
        stock: {
          increment: quantity,
        },

        stockVersion: {
          increment: 1,
        },
      },
    });
  },
};
