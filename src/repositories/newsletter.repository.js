import "server-only";

import { prisma } from "@/lib/prisma";

export const newsletterRepository = {
  findByEmail(email) {
    return prisma.newsletterSubscription.findUnique({ where: { email } });
  },

  savePending(email, tokenHash, tokenExpiresAt) {
    return prisma.newsletterSubscription.upsert({
      where: { email },
      create: { email, tokenHash, tokenExpiresAt },
      update: { tokenHash, tokenExpiresAt, consentedAt: new Date() },
    });
  },

  confirm(tokenHash, now) {
    return prisma.newsletterSubscription.updateMany({
      where: {
        tokenHash,
        tokenExpiresAt: { gt: now },
        confirmedAt: null,
      },
      data: {
        confirmedAt: now,
        tokenHash: null,
        tokenExpiresAt: null,
      },
    });
  },
};
