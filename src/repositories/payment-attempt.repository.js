import { prisma } from "@/lib/prisma";

export const paymentAttemptRepository = {
  async create(data, db = prisma) {
    return db.paymentAttempt.create({
      data,
    });
  },

  async findById(id, db = prisma) {
    return db.paymentAttempt.findUnique({
      where: { id },
      include: {
        payment: {
          include: {
            order: true,
          },
        },
      },
    });
  },

  async findLatest(paymentId, db = prisma) {
    return db.paymentAttempt.findFirst({
      where: { paymentId },
      orderBy: {
        attemptNumber: "desc",
      },
    });
  },

  async findActive(paymentId, db = prisma) {
    return db.paymentAttempt.findFirst({
      where: {
        paymentId,
        status: {
          in: ["CREATED", "OPEN", "PROCESSING"],
        },
      },
      orderBy: {
        attemptNumber: "desc",
      },
    });
  },

  async findByIdempotencyKey(idempotencyKey, db = prisma) {
    return db.paymentAttempt.findUnique({
      where: { idempotencyKey },
    });
  },

  async findBySessionId(stripeCheckoutSessionId, db = prisma) {
    return db.paymentAttempt.findFirst({
      where: { stripeCheckoutSessionId },
      include: {
        payment: {
          include: {
            order: true,
          },
        },
      },
    });
  },

  async findByPaymentIntentId(stripePaymentIntentId, db = prisma) {
    return db.paymentAttempt.findFirst({
      where: { stripePaymentIntentId },
      include: {
        payment: {
          include: {
            order: true,
          },
        },
      },
    });
  },

  async update(id, data, db = prisma) {
    return db.paymentAttempt.update({
      where: { id },
      data,
    });
  },

  findByPaymentId(paymentId, db = prisma) {
    return db.paymentAttempt.findMany({
      where: { paymentId },
      orderBy: {
        attemptNumber: "desc",
      },
    });
  },
};
