import { prisma } from "@/lib/prisma";

export const paymentRepository = {
  async findById(id, db = prisma) {
    return db.payment.findUnique({
      where: { id },
      include: {
        order: true,
        attempts: {
          orderBy: { attemptNumber: "desc" },
        },
      },
    });
  },

  async findByOrderId(orderId, userId, db = prisma) {
    return db.payment.findFirst({
      where: {
        orderId,
        order: {
          is: { userId },
        },
      },
      include: {
        order: true,
        attempts: {
          orderBy: { attemptNumber: "desc" },
        },
      },
    });
  },

  async update(id, data, db = prisma) {
    return db.payment.update({
      where: { id },
      data,
    });
  },

  async findMany({ skip = 0, take = 10, method, status } = {}, db = prisma) {
    return db.payment.findMany({
      where: {
        ...(method && { method }),
        ...(status && { status }),
      },

      skip,
      take,

      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      select: {
        id: true,
        orderId: true,
        method: true,
        status: true,
        amount: true,
        currency: true,
        transactionRef: true,
        paidAt: true,
        verifiedAt: true,
        refundedAt: true,
        createdAt: true,
        updatedAt: true,

        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            userId: true,
          },
        },
      },
    });
  },

  async count({ method, status } = {}, db = prisma) {
    return db.payment.count({
      where: {
        ...(method && { method }),
        ...(status && { status }),
      },
    });
  },

  async findAdminDetailById(id, db = prisma) {
    return db.payment.findUnique({
      where: { id },

      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            currency: true,
            paymentExpiresAt: true,
            createdAt: true,
            userId: true,
          },
        },

        attempts: {
          orderBy: {
            attemptNumber: "desc",
          },

          select: {
            id: true,
            attemptNumber: true,
            stripeCheckoutSessionId: true,
            stripePaymentIntentId: true,
            amount: true,
            currency: true,
            status: true,
            failureReason: true,
            expiresAt: true,
            completedAt: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });
  },

  async findCustomersByIds(userIds, db = prisma) {
    if (!userIds.length) return [];

    return db.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  },
};
