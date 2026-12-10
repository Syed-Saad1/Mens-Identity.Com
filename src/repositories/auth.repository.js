import "server-only";
import { prisma } from "@/lib/prisma";

export async function findUserByEmail(email) {
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
    },
  });
}
export async function createCustomer(data) {
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: "CUSTOMER",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
      createdAt: true,
    },
  });
}
export async function findVerificationUser(email) {
  return prisma.user.findUnique({
    where: { email },

    select: {
      id: true,
      email: true,
      status: true,
      emailVerifiedAt: true,
    },
  });
}
export async function markEmailVerified(userId, tx) {
  return tx.user.update({
    where: { id: userId },

    data: {
      emailVerifiedAt: new Date(),
    },

    select: {
      id: true,
      email: true,
      emailVerifiedAt: true,
    },
  });
}
export async function findLoginUser(email) {
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
    },
  });
}
export async function updateUserPassword(userId, passwordHash, tx) {
  return tx.user.update({
    where: {
      id: userId,
    },
    data: {
      passwordHash,
    },
    select: {
      id: true,
    },
  });
}
