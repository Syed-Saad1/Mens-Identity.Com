import "server-only";
import { prisma } from "@/lib/prisma";

export async function createOtp(data, db = prisma) {
  return db.otp.create({
    data: {
      userId: data.userId,
      codeHash: data.codeHash,
      purpose: data.purpose,
      expiresAt: data.expiresAt,
    },
  });
}

export async function findLatestOtp(userId, purpose, db = prisma) {
  return db.otp.findFirst({
    where: {
      userId,
      purpose,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function countRecentOtps(userId, purpose, since, db = prisma) {
  return db.otp.count({
    where: {
      userId,
      purpose,
      createdAt: {
        gte: since,
      },
    },
  });
}

export async function incrementOtpAttempts(otpId, db) {
  return db.otp.update({
    where: { id: otpId },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });
}

export async function markOtpUsed(otpId, db) {
  return db.otp.update({
    where: { id: otpId },
    data: {
      usedAt: new Date(),
    },
  });
}

export async function invalidateOtps(userId, purpose, db) {
  return db.otp.updateMany({
    where: {
      userId,
      purpose,
      OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
    },
    data: {
      usedAt: new Date(),
    },
  });
}
