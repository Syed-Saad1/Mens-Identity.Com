import "server-only";
import { prisma } from "@/lib/prisma";

function buildOrderWhere({
  search,
  status,
  paymentMethod,
  paymentStatus,
  customerId,
  matchingCustomerIds = [],
} = {}) {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (customerId) {
    where.userId = customerId;
  }

  if (paymentMethod || paymentStatus) {
    where.verifiedPayments = {
      some: {
        ...(paymentMethod && {
          method: paymentMethod,
        }),

        ...(paymentStatus && {
          status: paymentStatus,
        }),
      },
    };
  }

  if (search) {
    where.OR = [
      {
        orderNumber: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        trackingNumber: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];

    if (matchingCustomerIds.length > 0) {
      where.OR.push({
        userId: {
          in: matchingCustomerIds,
        },
      });
    }
  }

  return where;
}

const paymentSelect = {
  id: true,
  method: true,
  status: true,
  amount: true,
  currency: true,
  transactionRef: true,
  paidAt: true,
  verifiedAt: true,
  refundedAt: true,
};

const customerSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  status: true,
};

const orderListSelect = {
  id: true,
  orderNumber: true,
  userId: true,
  status: true,
  totalAmount: true,
  currency: true,
  courierName: true,
  trackingNumber: true,
  createdAt: true,
  updatedAt: true,

  verifiedPayments: {
    select: paymentSelect,
  },

  _count: {
    select: {
      items: true,
    },
  },
  deliveryAddress: {
    select: {
      city: true,
    },
  },
};

export const adminOrderRepository = {
  async cancelOrder(id, currentStatus, db) {
    return db.order.updateMany({
      where: {
        id,
        status: currentStatus,

        OR: [
          { inventoryRestoredAt: null },
          {
            inventoryRestoredAt: {
              isSet: false,
            },
          },
        ],
      },

      data: {
        status: "CANCELLED",
        inventoryRestoredAt: new Date(),
      },
    });
  },
  async findMany(
    { skip = 0, take = 10, sortOrder = "desc", ...filters } = {},
    db = prisma,
  ) {
    return db.order.findMany({
      where: buildOrderWhere(filters),

      skip,
      take,

      orderBy: [{ createdAt: sortOrder }, { id: sortOrder }],

      select: orderListSelect,
    });
  },
  async count(filters = {}, db = prisma) {
    return db.order.count({
      where: buildOrderWhere(filters),
    });
  },
  async findById(id, db = prisma) {
    return db.order.findUnique({
      where: { id },

      select: {
        id: true,
        orderNumber: true,
        userId: true,
        status: true,

        subtotal: true,
        discountAmount: true,
        shippingAmount: true,
        totalAmount: true,
        currency: true,

        deliveryAddress: true,
        customerNote: true,

        courierName: true,
        trackingNumber: true,

        paymentExpiresAt: true,
        paymentVersion: true,
        inventoryRestoredAt: true,

        createdAt: true,
        updatedAt: true,

        items: {
          select: {
            id: true,
            variantId: true,
            productName: true,
            variantName: true,
            sku: true,
            image: true,
            color: true,
            size: true,
            quantity: true,
            unitPrice: true,
            discountPerUnit: true,
            totalPrice: true,
          },
        },

        verifiedPayments: {
          select: paymentSelect,
        },

        statusHistory: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],

          select: {
            id: true,
            previousStatus: true,
            newStatus: true,
            changedById: true,
            note: true,
            createdAt: true,
          },
        },
      },
    });
  },
  async findCustomersByIds(customerIds, db = prisma) {
    if (!customerIds.length) {
      return [];
    }

    return db.user.findMany({
      where: {
        id: {
          in: customerIds,
        },
      },

      select: customerSelect,
    });
  },
  async findCustomerIdsBySearch(search, db = prisma) {
    if (!search) {
      return [];
    }

    const customers = await db.user.findMany({
      where: {
        role: "CUSTOMER",

        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      },

      select: {
        id: true,
      },
    });

    return customers.map((customer) => customer.id);
  },
  async updateStatus(id, currentStatus, data, db) {
    return db.order.updateMany({
      where: {
        id,
        status: currentStatus,
      },

      data: {
        status: data.status,

        ...(data.courierName !== undefined && {
          courierName: data.courierName,
        }),

        ...(data.trackingNumber !== undefined && {
          trackingNumber: data.trackingNumber,
        }),
      },
    });
  },
  async updateTracking(id, currentStatus, data, db) {
    return db.order.updateMany({
      where: {
        id,
        status: currentStatus,
      },

      data: {
        courierName: data.courierName,
        trackingNumber: data.trackingNumber,
      },
    });
  },
  async createStatusHistory(data, db) {
    return db.orderStatusHistory.create({
      data: {
        orderId: data.orderId,
        previousStatus: data.previousStatus,
        newStatus: data.newStatus,
        changedById: data.changedById,
        note: data.note,
      },
    });
  },
  async createAuditLog(data, db) {
    return db.auditLog.create({
      data: {
        actorId: data.actorId,
        action: data.action,
        entityType: "ORDER",
        entityId: data.orderId,
        orderId: data.orderId,
        description: data.description,
        metadata: data.metadata,
      },
    });
  },
};
