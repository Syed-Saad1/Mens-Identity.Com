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
};
