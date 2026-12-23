import { prisma } from "@/lib/prisma";
import "server-only";

const customerSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  status: true,
  emailVerifiedAt: true,
  createdAt: true,
  updatedAt: true,

  _count: {
    select: {
      orders: true,
    },
  },
};
const customerOrderSelect = {
  id: true,
  orderNumber: true,
  status: true,
  totalAmount: true,
  currency: true,
  courierName: true,
  trackingNumber: true,
  createdAt: true,
  updatedAt: true,

  verifiedPayments: {
    select: {
      id: true,
      method: true,
      status: true,
      amount: true,
      currency: true,
    },
  },

  _count: {
    select: {
      items: true,
    },
  },
};
const buildCustomerWhere = (filters = {}) => {
  const where = {
    role: "CUSTOMER",
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where.OR = [
      {
        name: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
      {
        email: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
      {
        phone: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
    ];
  }

  return where;
};
const buildCustomerOrderWhere = (customerId, filters = {}) => ({
  userId: customerId,

  ...(filters.status && {
    status: filters.status,
  }),
});

export const adminCustomerRepository = {
  findMany: async (filters) => {
    const { page, limit, sortOrder } = filters;

    return prisma.user.findMany({
      where: buildCustomerWhere(filters),

      select: customerSelect,

      skip: (page - 1) * limit,
      take: limit,

      orderBy: [{ createdAt: sortOrder }, { id: sortOrder }],
    });
  },
  count: async (filters) => {
    return prisma.user.count({
      where: buildCustomerWhere(filters),
    });
  },
  findById: async (id) => {
    return prisma.user.findFirst({
      where: {
        id,
        role: "CUSTOMER",
      },

      select: customerSelect,
    });
  },
  findOrders: async (customerId, filters) => {
    const { page, limit, sortOrder } = filters;

    return prisma.order.findMany({
      where: buildCustomerOrderWhere(customerId, filters),

      select: customerOrderSelect,

      skip: (page - 1) * limit,
      take: limit,

      orderBy: [{ createdAt: sortOrder }, { id: sortOrder }],
    });
  },
  countOrders: async (customerId, filters) => {
    return prisma.order.count({
      where: buildCustomerOrderWhere(customerId, filters),
    });
  },
  getOrderStatistics: async (customerId) => {
    return prisma.order.groupBy({
      by: ["status"],

      where: {
        userId: customerId,
      },

      _count: {
        _all: true,
      },
    });
  },
  getTotalSpent: async (customerId) => {
    return prisma.payment.aggregate({
      where: {
        status: "PAID",
        currency: "PKR",

        order: {
          is: {
            userId: customerId,
            status: "DELIVERED",
            currency: "PKR",
          },
        },
      },

      _sum: {
        amount: true,
      },
    });
  },
  findDefaultAddresses: async (customerIds) => {
    if (!customerIds.length) return [];

    return prisma.address.findMany({
      where: {
        userId: {
          in: customerIds,
        },
        isDefault: true,
      },

      select: {
        userId: true,
        addressLine: true,
        landmark: true,
        city: true,
        province: true,
        postalCode: true,
        country: true,
      },

      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });
  },
  getCustomerSpending: async (customerIds) => {
    if (!customerIds.length) return [];

    return prisma.order.groupBy({
      by: ["userId"],

      where: {
        userId: {
          in: customerIds,
        },

        status: "DELIVERED",
        currency: "PKR",

        verifiedPayments: {
          some: {
            status: "PAID",
            currency: "PKR",
          },
        },
      },

      _sum: {
        totalAmount: true,
      },
    });
  },
  findStatusById: async (id, db = prisma) => {
    return db.user.findFirst({
      where: {
        id,
        role: "CUSTOMER",
      },

      select: {
        id: true,
        status: true,
      },
    });
  },
  updateStatus: async (id, currentStatus, nextStatus, db) => {
    return db.user.updateMany({
      where: {
        id,
        role: "CUSTOMER",
        status: currentStatus,
      },

      data: {
        status: nextStatus,
      },
    });
  },
  revokeSessions: async (customerId, db) => {
    return db.session.deleteMany({
      where: {
        userId: customerId,
      },
    });
  },
  createStatusAuditLog: async (data, db) => {
    return db.auditLog.create({
      data: {
        actorId: data.adminId,

        action: "STATUS_CHANGE",

        entityType: "USER",

        entityId: data.customerId,

        description: "Customer account status updated",

        metadata: {
          previousStatus: data.previousStatus,
          newStatus: data.newStatus,
          reason: data.reason,
          revokedSessions: data.revokedSessions,
        },
      },
    });
  },
};
