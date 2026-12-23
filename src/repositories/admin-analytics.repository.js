import "server-only";

import { prisma } from "@/lib/prisma";

const paidPaymentWhere = (startDate, endDate) => ({
  status: "PAID",
  currency: "PKR",
  paidAt: {
    gte: startDate,
    lt: endDate,
  },
});
const orderDateWhere = (startDate, endDate) => ({
  createdAt: {
    gte: startDate,
    lt: endDate,
  },
  currency: "PKR",
});
const lowStockWhere = (threshold) => ({
  isActive: true,

  stock: {
    lt: threshold,
  },

  product: {
    is: {
      status: "ACTIVE",

      OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
    },
  },
});
export const adminAnalyticsRepository = {
  getRevenue: async (startDate, endDate) => {
    return prisma.payment.aggregate({
      where: paidPaymentWhere(startDate, endDate),

      _sum: {
        amount: true,
      },

      _count: {
        _all: true,
      },
    });
  },
  getOrderSummary: async (startDate, endDate) => {
    return prisma.order.aggregate({
      where: orderDateWhere(startDate, endDate),

      _count: {
        _all: true,
      },

      _sum: {
        totalAmount: true,
      },

      _avg: {
        totalAmount: true,
      },
    });
  },
  countPendingStripePayments: async () => {
    return prisma.payment.count({
      where: {
        method: "STRIPE",
        status: "PENDING",
        currency: "PKR",
      },
    });
  },
  countLowStockVariants: async (threshold = 5) => {
    return prisma.productVariant.count({
      where: lowStockWhere(threshold),
    });
  },
  getDailyRevenue: async (startDate, endDate) => {
    return prisma.payment.findMany({
      where: paidPaymentWhere(startDate, endDate),

      select: {
        amount: true,
        paidAt: true,
      },

      orderBy: {
        paidAt: "asc",
      },
    });
  },
  getOrderStatusBreakdown: async (startDate, endDate) => {
    return prisma.order.groupBy({
      by: ["status"],

      where: orderDateWhere(startDate, endDate),

      _count: {
        _all: true,
      },
    });
  },
  getRecentOrders: async (limit = 5) => {
    return prisma.order.findMany({
      where: {
        currency: "PKR",
      },

      select: {
        id: true,
        orderNumber: true,
        userId: true,
        status: true,
        totalAmount: true,
        currency: true,
        createdAt: true,

        verifiedPayments: {
          select: {
            id: true,
            method: true,
            status: true,
            amount: true,
            currency: true,
          },
        },
      },

      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      take: limit,
    });
  },
  findCustomersByIds: async (customerIds) => {
    if (!customerIds.length) return [];

    return prisma.user.findMany({
      where: {
        id: {
          in: customerIds,
        },
      },

      select: {
        id: true,
        name: true,
      },
    });
  },
  getLowStockVariants: async (threshold = 5, limit = 5) => {
    return prisma.productVariant.findMany({
      where: lowStockWhere(threshold),

      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        productId: true,

        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },

      orderBy: [{ stock: "asc" }, { id: "asc" }],

      take: limit,
    });
  },
  getRevenueByPaymentMethod: async (startDate, endDate) => {
    return prisma.payment.groupBy({
      by: ["method"],

      where: paidPaymentWhere(startDate, endDate),

      _sum: {
        amount: true,
      },

      _count: {
        _all: true,
      },

      orderBy: {
        _sum: {
          amount: "desc",
        },
      },
    });
  },
  getCityRevenueSource: async (startDate, endDate) => {
    return prisma.payment.findMany({
      where: paidPaymentWhere(startDate, endDate),

      select: {
        orderId: true,
        amount: true,
      },
    });
  },
  findOrderCitiesByIds: async (orderIds) => {
    if (!orderIds.length) return [];

    return prisma.order.findMany({
      where: {
        id: {
          in: orderIds,
        },
        currency: "PKR",
      },

      select: {
        id: true,

        deliveryAddress: {
          select: {
            city: true,
          },
        },
      },
    });
  },
  getSoldProductVariants: async (startDate, endDate) => {
    return prisma.orderItem.groupBy({
      by: ["variantId", "productName"],

      where: {
        order: {
          is: {
            status: "DELIVERED",
            currency: "PKR",

            verifiedPayments: {
              some: paidPaymentWhere(startDate, endDate),
            },
          },
        },
      },

      _sum: {
        quantity: true,
        totalPrice: true,
      },
    });
  },
  findVariantProductsByIds: async (variantIds) => {
    if (!variantIds.length) return [];

    return prisma.productVariant.findMany({
      where: {
        id: {
          in: variantIds,
        },
      },

      select: {
        id: true,
        productId: true,

        product: {
          select: {
            id: true,
            name: true,

            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  },
};
