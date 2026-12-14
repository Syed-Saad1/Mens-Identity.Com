import { prisma } from "@/lib/prisma";
import "server-only";

const cartInclude = {
  items: {
    orderBy: {
      createdAt: "desc",
    },

    include: {
      variant: {
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
      },
    },
  },
};

export const cartRepository = {
  findByUserId(userId, db = prisma) {
    return db.cart.findUnique({
      where: {
        userId,
      },

      include: cartInclude,
    });
  },

  findOrCreate(userId, db = prisma) {
    return db.cart.upsert({
      where: {
        userId,
      },

      update: {},

      create: {
        userId,
      },

      include: cartInclude,
    });
  },

  findItem(cartId, variantId, db = prisma) {
    return db.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId,
          variantId,
        },
      },
    });
  },

  findItemById(cartId, itemId, db = prisma) {
    return db.cartItem.findFirst({
      where: {
        id: itemId,
        cartId,
      },

      include: {
        variant: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });
  },

  createItem(data, db = prisma) {
    return db.cartItem.create({
      data,
    });
  },

  updateItem(cartId, itemId, quantity, db = prisma) {
    return db.cartItem.update({
      where: {
        id: itemId,
        cartId,
      },

      data: {
        quantity,
      },
    });
  },

  removeItem(cartId, itemId, db = prisma) {
    return db.cartItem.delete({
      where: {
        id: itemId,
        cartId,
      },
    });
  },

  clearItems(cartId, db = prisma) {
    return db.cartItem.deleteMany({
      where: {
        cartId,
      },
    });
  },
};
