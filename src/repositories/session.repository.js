import "server-only";
import { prisma } from "@/lib/prisma";

export async function createSession(data, db = prisma) {
  return db.session.create({
    data,
    select: {
      id: true,
      expiresAt: true,
    },
  });
}
export async function findSessionByTokenHash(tokenHash) {
  return prisma.session.findUnique({
    where: {
      tokenHash,
    },

    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,

      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
        },
      },
    },
  });
}

export async function revokeSession(tokenHash) {
  return prisma.session.updateMany({
    where: {
      tokenHash,
      OR: [{ revokedAt: null }, { revokedAt: { isSet: false } }],
    },

    data: {
      revokedAt: new Date(),
    },
  });
}
export async function revokeAllUserSessions(userId, tx) {
  return tx.session.updateMany({
    where: {
      userId,
      OR: [{ revokedAt: null }, { revokedAt: { isSet: false } }],
    },

    data: {
      revokedAt: new Date(),
    },
  });
}
