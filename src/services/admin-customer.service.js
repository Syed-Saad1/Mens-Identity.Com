import "server-only";
import { adminCustomerRepository } from "@/repositories/admin-customer.repository";
import { runTransaction } from "@/utils/database/run-transaction";
import { canTransitionCustomerStatus } from "@/constants/customer.constants";
import { ApiError } from "@/utils/api/api-error";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];
const createPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
const formatCustomerResponse = (customer) => {
  const { _count, ...data } = customer;

  return {
    ...data,

    isEmailVerified: Boolean(customer.emailVerifiedAt),

    totalOrders: _count?.orders ?? 0,
  };
};
const formatCustomerOrderResponse = (order) => {
  const { verifiedPayments, _count, ...data } = order;

  return {
    ...data,

    payments: verifiedPayments ?? [],

    itemCount: _count?.items ?? 0,
  };
};
const getCustomerOrThrow = async (id) => {
  const customer = await adminCustomerRepository.findById(id);

  if (!customer) {
    throw new ApiError({
      statusCode: 404,
      code: "CUSTOMER_NOT_FOUND",
      message: "Customer not found",
    });
  }

  return customer;
};

export const adminCustomerService = {
  getCustomers: async (query) => {
    const { page, limit } = query;

    const [customers, total] = await Promise.all([
      adminCustomerRepository.findMany(query),
      adminCustomerRepository.count(query),
    ]);

    const customerIds = customers?.map((customer) => customer.id);

    const [addresses, spending] = await Promise.all([
      adminCustomerRepository.findDefaultAddresses(customerIds),

      adminCustomerRepository.getCustomerSpending(customerIds),
    ]);

    const addressMap = new Map();

    for (const address of addresses) {
      if (!addressMap.has(address.userId)) {
        addressMap.set(address.userId, address);
      }
    }

    const spendingMap = new Map(
      spending.map((item) => [item.userId, item._sum.totalAmount ?? 0]),
    );

    return {
      customers: customers.map((customer) => ({
        ...formatCustomerResponse(customer),

        city: addressMap.get(customer.id)?.city ?? null,

        totalSpent: spendingMap.get(customer.id) ?? 0,
      })),

      pagination: createPagination(page, limit, total),
    };
  },
  getCustomerById: async (id) => {
    const customer = await getCustomerOrThrow(id);

    const [orderGroups, spending, addresses] = await Promise.all([
      adminCustomerRepository.getOrderStatistics(id),

      adminCustomerRepository.getCustomerSpending([id]),

      adminCustomerRepository.findDefaultAddresses([id]),
    ]);

    const ordersByStatus = Object.fromEntries(
      ORDER_STATUSES.map((status) => [status, 0]),
    );

    for (const group of orderGroups) {
      ordersByStatus[group.status] = group._count._all;
    }

    const totalOrders = Object.values(ordersByStatus).reduce(
      (total, count) => total + count,
      0,
    );

    const defaultAddress = addresses[0] ?? null;

    return {
      ...formatCustomerResponse(customer),

      totalOrders,

      defaultAddress,

      statistics: {
        totalOrders,
        ordersByStatus,

        totalSpent: spending[0]?._sum.totalAmount ?? 0,

        currency: "PKR",
      },
    };
  },
  getCustomerOrders: async (id, query) => {
    await getCustomerOrThrow(id);

    const { page, limit } = query;

    const [orders, total] = await Promise.all([
      adminCustomerRepository.findOrders(id, query),

      adminCustomerRepository.countOrders(id, query),
    ]);

    return {
      orders: orders.map(formatCustomerOrderResponse),

      pagination: createPagination(page, limit, total),
    };
  },
  updateCustomerStatus: async (id, data, adminId) => {
    return runTransaction(async (tx) => {
      const customer = await adminCustomerRepository.findStatusById(id, tx);

      if (!customer) {
        throw new ApiError({
          statusCode: 404,
          code: "CUSTOMER_NOT_FOUND",
          message: "Customer not found",
        });
      }

      if (customer.status !== data.expectedStatus) {
        throw new ApiError({
          statusCode: 409,
          code: "CUSTOMER_STATUS_CHANGED",
          message: "Customer status has changed. Refresh and try again.",
        });
      }

      if (!canTransitionCustomerStatus(customer.status, data.status)) {
        throw new ApiError({
          statusCode: 409,
          code: "INVALID_CUSTOMER_STATUS_TRANSITION",
          message: "Invalid customer status transition",
        });
      }

      const updated = await adminCustomerRepository.updateStatus(
        id,
        customer.status,
        data.status,
        tx,
      );

      if (updated.count !== 1) {
        throw new ApiError({
          statusCode: 409,
          code: "CUSTOMER_STATUS_UPDATE_CONFLICT",
          message:
            "Customer status could not be updated. Refresh and try again.",
        });
      }

      const revoked = await adminCustomerRepository.revokeSessions(id, tx);

      await adminCustomerRepository.createStatusAuditLog(
        {
          adminId,
          customerId: id,
          previousStatus: customer.status,
          newStatus: data.status,
          reason: data.reason,
          revokedSessions: revoked.count,
        },
        tx,
      );

      return {
        customerId: id,
        previousStatus: customer.status,
        status: data.status,
        revokedSessions: revoked.count,
      };
    });
  },
};
