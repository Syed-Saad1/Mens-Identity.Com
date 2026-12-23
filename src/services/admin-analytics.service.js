import "server-only";

import { adminAnalyticsRepository } from "@/repositories/admin-analytics.repository";

import {
  getPakistanDateKey,
  getDashboardDateRange,
  getMonthlyDateRange,
  getDateKeys,
} from "@/utils/analytics-date";

const LOW_STOCK_THRESHOLD = 5;

const RECENT_ORDER_LIMIT = 5;

const LOW_STOCK_LIMIT = 5;

const TOP_CITY_LIMIT = 5;

const TOP_PRODUCT_LIMIT = 10;

const ORDER_STATUS_GROUPS = [
  {
    key: "pending",
    label: "Pending",
    statuses: ["PENDING"],
  },
  {
    key: "processing",
    label: "Confirmed / Processing",
    statuses: ["CONFIRMED", "PROCESSING"],
  },
  {
    key: "shipping",
    label: "Shipped / Out for Delivery",
    statuses: ["SHIPPED", "OUT_FOR_DELIVERY"],
  },
  {
    key: "delivered",
    label: "Delivered",
    statuses: ["DELIVERED"],
  },
  {
    key: "cancelled",
    label: "Cancelled / Returned",
    statuses: ["CANCELLED", "RETURNED"],
  },
];

const PAYMENT_METHOD_LABELS = {
  COD: "Cash on Delivery",
  STRIPE: "Stripe",
  BANK_TRANSFER: "Bank Transfer",
};
const roundPercentage = (value) => Math.round(value * 100) / 100;

const calculatePercentage = (value, total) => {
  if (total <= 0) return 0;

  return roundPercentage((value / total) * 100);
};

const calculateGrowth = (current, previous) => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return roundPercentage(((current - previous) / previous) * 100);
};

const formatPeriod = (startDate, endDate) => ({
  startDate: getPakistanDateKey(startDate),

  endDate: getPakistanDateKey(new Date(endDate.getTime() - 1)),

  timezone: "Asia/Karachi",
});
const buildDailyRevenue = (payments, startDate, endDate) => {
  const revenueMap = new Map(
    getDateKeys(startDate, endDate).map((date) => [date, 0]),
  );

  for (const payment of payments) {
    if (!payment.paidAt) continue;

    const date = getPakistanDateKey(payment.paidAt);

    if (!revenueMap.has(date)) continue;

    revenueMap.set(date, revenueMap.get(date) + payment.amount);
  }

  return Array.from(revenueMap, ([date, revenue]) => ({
    date,
    revenue,
  }));
};
const buildOrderStatusBreakdown = (rows, totalOrders) => {
  const statusMap = new Map(rows.map((row) => [row.status, row._count._all]));

  return ORDER_STATUS_GROUPS.map((group) => {
    const count = group.statuses.reduce(
      (total, status) => total + (statusMap.get(status) ?? 0),
      0,
    );

    return {
      key: group.key,
      label: group.label,
      count,
      percentage: calculatePercentage(count, totalOrders),
    };
  });
};
const formatRecentOrders = (orders, customers) => {
  const customerMap = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  return orders.map((order) => {
    const { verifiedPayments, userId, ...orderData } = order;

    return {
      ...orderData,

      customer: customerMap.get(userId) ?? null,

      payments: verifiedPayments ?? [],
    };
  });
};
const buildPaymentMethodRevenue = (rows) => {
  const totalRevenue = rows.reduce(
    (total, row) => total + (row._sum.amount ?? 0),
    0,
  );

  return rows.map((row) => {
    const revenue = row._sum.amount ?? 0;

    return {
      method: row.method,

      label: PAYMENT_METHOD_LABELS[row.method] ?? row.method,

      revenue,

      paymentCount: row._count._all,

      percentage: calculatePercentage(revenue, totalRevenue),
    };
  });
};
const buildCityRevenue = (payments, orders) => {
  const orderMap = new Map(orders.map((order) => [order.id, order]));

  const cityMap = new Map();

  let totalRevenue = 0;

  for (const payment of payments) {
    const order = orderMap.get(payment.orderId);

    const city =
      order?.deliveryAddress?.city?.trim().replace(/\s+/g, " ") || "Unknown";

    const key = city.toLowerCase();

    const existing = cityMap.get(key) ?? {
      city,
      revenue: 0,
    };

    existing.revenue += payment.amount;

    totalRevenue += payment.amount;

    cityMap.set(key, existing);
  }

  return Array.from(cityMap.values())
    .map((item) => ({
      ...item,

      percentage: calculatePercentage(item.revenue, totalRevenue),
    }))
    .sort((a, b) => b.revenue - a.revenue || a.city.localeCompare(b.city))
    .slice(0, TOP_CITY_LIMIT);
};
const buildBestSellingProducts = (soldVariants, variants) => {
  const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

  const productMap = new Map();

  for (const row of soldVariants) {
    const variant = variantMap.get(row.variantId);

    const product = variant?.product;

    const key = variant?.productId
      ? `product:${variant.productId}`
      : `variant:${row.variantId}`;

    const existing = productMap.get(key) ?? {
      productId: variant?.productId ?? null,

      productName: product?.name ?? row.productName,

      categoryName: product?.category?.name ?? "Unknown Category",

      unitsSold: 0,

      revenue: 0,
    };

    existing.unitsSold += row._sum.quantity ?? 0;

    existing.revenue += row._sum.totalPrice ?? 0;

    productMap.set(key, existing);
  }

  return Array.from(productMap.values())
    .sort(
      (a, b) =>
        b.unitsSold - a.unitsSold ||
        b.revenue - a.revenue ||
        a.productName.localeCompare(b.productName),
    )
    .slice(0, TOP_PRODUCT_LIMIT);
};
export const adminAnalyticsService = {
  getDashboard: async ({ days = 7 } = {}) => {
    const { startDate, endDate, previousStartDate, previousEndDate } =
      getDashboardDateRange(days);

    const [
      currentRevenue,
      previousRevenue,
      orderSummary,
      pendingStripePayments,
      lowStockCount,
      dailyRevenueRows,
      orderStatusRows,
      recentOrders,
      lowStockVariants,
    ] = await Promise.all([
      adminAnalyticsRepository.getRevenue(startDate, endDate),

      adminAnalyticsRepository.getRevenue(previousStartDate, previousEndDate),

      adminAnalyticsRepository.getOrderSummary(startDate, endDate),

      adminAnalyticsRepository.countPendingStripePayments(),

      adminAnalyticsRepository.countLowStockVariants(LOW_STOCK_THRESHOLD),

      adminAnalyticsRepository.getDailyRevenue(startDate, endDate),

      adminAnalyticsRepository.getOrderStatusBreakdown(startDate, endDate),

      adminAnalyticsRepository.getRecentOrders(RECENT_ORDER_LIMIT),

      adminAnalyticsRepository.getLowStockVariants(
        LOW_STOCK_THRESHOLD,
        LOW_STOCK_LIMIT,
      ),
    ]);

    const customerIds = [...new Set(recentOrders.map((order) => order.userId))];

    const customers =
      await adminAnalyticsRepository.findCustomersByIds(customerIds);

    const revenue = currentRevenue._sum.amount ?? 0;

    const previousPeriodRevenue = previousRevenue._sum.amount ?? 0;

    const totalOrders = orderSummary._count._all ?? 0;

    const averageOrderValue = Math.round(orderSummary._avg.totalAmount ?? 0);

    return {
      currency: "PKR",

      period: {
        days,

        ...formatPeriod(startDate, endDate),

        previousPeriod: formatPeriod(previousStartDate, previousEndDate),
      },

      metrics: {
        revenue,

        previousRevenue: previousPeriodRevenue,

        revenueGrowth: calculateGrowth(revenue, previousPeriodRevenue),

        totalOrders,

        averageOrderValue,

        pendingStripePayments,

        lowStockVariants: lowStockCount,

        lowStockThreshold: LOW_STOCK_THRESHOLD,
      },

      dailySalesTrend: buildDailyRevenue(dailyRevenueRows, startDate, endDate),

      orderStatusBreakdown: buildOrderStatusBreakdown(
        orderStatusRows,
        totalOrders,
      ),

      recentOrders: formatRecentOrders(recentOrders, customers),

      lowStockAlerts: lowStockVariants,
    };
  },
  getSalesAnalytics: async ({ month } = {}) => {
    const {
      month: selectedMonth,
      startDate,
      endDate,
    } = getMonthlyDateRange(month);

    const [paymentMethodRows, cityRevenueRows, soldVariantRows] =
      await Promise.all([
        adminAnalyticsRepository.getRevenueByPaymentMethod(startDate, endDate),

        adminAnalyticsRepository.getCityRevenueSource(startDate, endDate),

        adminAnalyticsRepository.getSoldProductVariants(startDate, endDate),
      ]);

    const orderIds = [
      ...new Set(cityRevenueRows.map((payment) => payment.orderId)),
    ];

    const variantIds = [
      ...new Set(soldVariantRows.map((row) => row.variantId)),
    ];

    const [orders, variants] = await Promise.all([
      adminAnalyticsRepository.findOrderCitiesByIds(orderIds),

      adminAnalyticsRepository.findVariantProductsByIds(variantIds),
    ]);

    const revenueByPaymentMethod = buildPaymentMethodRevenue(paymentMethodRows);

    const topCities = buildCityRevenue(cityRevenueRows, orders);

    const bestSellingProducts = buildBestSellingProducts(
      soldVariantRows,
      variants,
    );

    const totalRevenue = revenueByPaymentMethod.reduce(
      (total, item) => total + item.revenue,
      0,
    );

    const totalUnitsSold = soldVariantRows.reduce(
      (total, row) => total + (row._sum.quantity ?? 0),
      0,
    );

    const totalProductRevenue = soldVariantRows.reduce(
      (total, row) => total + (row._sum.totalPrice ?? 0),
      0,
    );

    return {
      currency: "PKR",

      period: {
        month: selectedMonth,

        ...formatPeriod(startDate, endDate),
      },

      summary: {
        totalRevenue,
        totalUnitsSold,
        totalProductRevenue,
      },

      revenueByPaymentMethod,

      topCities,

      bestSellingProducts,
    };
  },
};
