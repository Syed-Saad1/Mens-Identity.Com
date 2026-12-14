import "server-only";
import { prisma } from "@/lib/prisma";

export const addressRepository = {
  async findByUserId(userId, db = prisma) {
    return db.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
  },

  async findById(id, userId, db = prisma) {
    return db.address.findFirst({
      where: {
        id,
        userId,
      },
    });
  },

  async countByUserId(userId, db = prisma) {
    return db.address.count({
      where: { userId },
    });
  },

  async findDefault(userId, db = prisma) {
    return db.address.findFirst({
      where: {
        userId,
        isDefault: true,
      },
    });
  },

  async create(userId, data, db = prisma) {
    return db.address.create({
      data: {
        ...data,
        userId,
      },
    });
  },

  async update(id, userId, data, db = prisma) {
    return db.address.update({
      where: {
        id,
        userId,
      },
      data,
    });
  },

  async remove(id, userId, db = prisma) {
    return db.address.delete({
      where: {
        id,
        userId,
      },
    });
  },

  async clearDefault(userId, db = prisma) {
    return db.address.updateMany({
      where: {
        userId,
        isDefault: true,
      },
      data: {
        isDefault: false,
      },
    });
  },

  async setDefault(id, userId, db = prisma) {
    return db.address.update({
      where: {
        id,
        userId,
      },
      data: {
        isDefault: true,
      },
    });
  },

  async findLatest(userId, db = prisma) {
    return db.address.findFirst({
      where: { userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  },
};
