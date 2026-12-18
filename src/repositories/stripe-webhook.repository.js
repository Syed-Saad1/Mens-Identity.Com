import { prisma } from "@/lib/prisma";

export const stripeWebhookRepository = {
  async findByEventId(stripeEventId, db = prisma) {
    return db.stripeWebhookEvent.findUnique({
      where: { stripeEventId },
    });
  },

  async create(data, db = prisma) {
    return db.stripeWebhookEvent.create({
      data,
    });
  },
};
