import "server-only";

import { prisma } from "@/lib/prisma";

export const orderRepository = {
  async createOrder(data, db = prisma) {
    return db.order.create({
      data,
    });
  },

  async createOrderItems(orderId, items, db = prisma) {
    return db.orderItem.createMany({
      data: items.map((item) => ({
        ...item,
        orderId,
      })),
    });
  },

  async createPayment(orderId, data, db = prisma) {
    return db.payment.create({
      data: {
        ...data,
        orderId,
      },
    });
  },

  async createStatusHistory(orderId, data, db = prisma) {
    return db.orderStatusHistory.create({
      data: {
        ...data,
        orderId,
      },
    });
  },

  async findById(id, userId, db = prisma) {
    return db.order.findFirst({
      where: {
        id,
        userId,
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

  findByUserId(userId, { skip = 0, take = 10, status } = {}, db = prisma) {
    return db.order.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      skip,
      take,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        items: true,
        verifiedPayments: true,
      },
    });
  },

  countByUserId(userId, status, db = prisma) {
    return db.order.count({
      where: {
        userId,
        ...(status && { status }),
      },
    });
  },
  findExpiredStripeOrders(limit = 50, db = prisma) {
    return db.order.findMany({
      where: {
        status: "PENDING",

        paymentExpiresAt: {
          lte: new Date(),
        },

        verifiedPayments: {
          some: {
            method: "STRIPE",
            status: {
              in: ["PENDING", "FAILED"],
            },
          },
        },
      },

      orderBy: {
        paymentExpiresAt: "asc",
      },

      take: limit,
    });
  },
  async lockForPayment(orderId, db) {
    if (!db) {
      throw new Error("Transaction client is required");
    }

    return db.order.updateMany({
      where: {
        id: orderId,
        paymentVersion: {
          lt: 2147483647,
        },
      },
      data: {
        paymentVersion: {
          increment: 1,
        },
      },
    });
  },
};
