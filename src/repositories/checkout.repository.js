import "server-only";

import { prisma } from "@/lib/prisma";

export const checkoutRepository = {
  async findCart(userId, db = prisma) {
    return db.cart.findUnique({
      where: { userId },

      include: {
        items: {
          orderBy: {
            createdAt: "asc",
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
      },
    });
  },

  async findOrderByIdempotencyKey(userId, idempotencyKey, db = prisma) {
    return db.order.findUnique({
      where: {
        userId_idempotencyKey: {
          userId,
          idempotencyKey,
        },
      },

      include: {
        items: true,
        verifiedPayments: true,
        statusHistory: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });
  },

  async findOrderByNumber(orderNumber, db = prisma) {
    return db.order.findUnique({
      where: { orderNumber },

      select: {
        id: true,
        orderNumber: true,
      },
    });
  },
};
