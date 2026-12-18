import "server-only";

import { adminOrderRepository } from "@/repositories/admin-order.repository";
import { orderRepository } from "@/repositories/order.repository";

import { ApiError } from "@/utils/api/api-error";
import { runTransaction } from "@/utils/database/run-transaction";

import { adminOrderCancellationService } from "@/services/admin-order-cancellation.service";
import { adminCodPaymentService } from "@/services/admin-cod-payment.service";

import {
  canTransitionOrder,
  canFulfillOrder,
  requiresTracking,
  getAllowedOrderTransitions,
} from "@/utils/order-transition.utils";

async function attachCustomers(orders, db) {
  const customerIds = [
    ...new Set(orders.map((order) => order.userId).filter(Boolean)),
  ];

  const customers = customerIds.length
    ? await adminOrderRepository.findCustomersByIds(customerIds, db)
    : [];

  const customerMap = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  return orders.map((order) => ({
    ...order,
    user: customerMap.get(order.userId) ?? null,
  }));
}

function formatAdminOrderResponse(order) {
  const { verifiedPayments, paymentVersion, _count, ...rest } = order;

  return {
    ...rest,

    payments: verifiedPayments ?? [],

    ...(_count && {
      itemCount: _count.items,
    }),

    allowedTransitions: getAllowedOrderTransitions(order.status),
  };
}

async function getOrderOrThrow(id, db) {
  const order = await adminOrderRepository.findById(id, db);

  if (!order) {
    throw new ApiError({
      statusCode: 404,
      code: "ORDER_NOT_FOUND",
      message: "Order not found",
    });
  }

  return order;
}

function getOrderPayment(order) {
  const payments = order.verifiedPayments ?? [];

  if (payments.length !== 1) {
    throw new ApiError({
      statusCode: 409,
      code: "INVALID_ORDER_PAYMENT",
      message: "Order payment requires reconciliation",
    });
  }

  const payment = payments[0];

  if (
    payment.amount !== order.totalAmount ||
    payment.currency !== order.currency
  ) {
    throw new ApiError({
      statusCode: 409,
      code: "PAYMENT_AMOUNT_MISMATCH",
      message: "Order and payment amounts do not match",
    });
  }

  return payment;
}

async function lockOrder(id, db) {
  await getOrderOrThrow(id, db);

  const result = await orderRepository.lockForPayment(id, db);

  if (result.count !== 1) {
    throw new ApiError({
      statusCode: 409,
      code: "ORDER_CONFLICT",
      message: "Unable to lock order",
    });
  }

  return getOrderOrThrow(id, db);
}

function ensureOrderNotRestored(order) {
  if (order.inventoryRestoredAt) {
    throw new ApiError({
      statusCode: 409,
      code: "ORDER_INVENTORY_RESTORED",
      message: "Order inventory has already been restored",
    });
  }
}

export const adminOrderService = {
  async getOrders(query) {
    const { page, limit, sortOrder, ...filters } = query;

    const skip = (page - 1) * limit;

    const matchingCustomerIds = filters.search
      ? await adminOrderRepository.findCustomerIdsBySearch(filters.search)
      : [];

    const orderFilters = {
      ...filters,
      matchingCustomerIds,
    };

    const [orders, total] = await Promise.all([
      adminOrderRepository.findMany({
        ...orderFilters,
        skip,
        take: limit,
        sortOrder,
      }),

      adminOrderRepository.count(orderFilters),
    ]);

    const enrichedOrders = await attachCustomers(orders);

    return {
      orders: enrichedOrders.map(formatAdminOrderResponse),

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getOrderById(id) {
    const order = await getOrderOrThrow(id);

    const [enrichedOrder] = await attachCustomers([order]);

    return formatAdminOrderResponse(enrichedOrder);
  },

  async updateOrderStatus(id, data, adminId) {
    return runTransaction(async (tx) => {
      const order = await lockOrder(id, tx);

      const currentStatus = order.status;
      const nextStatus = data.status;

      if (["PENDING", "CANCELLED", "RETURNED"].includes(nextStatus)) {
        throw new ApiError({
          statusCode: 400,
          code: "INVALID_STATUS_OPERATION",
          message: "Requested status requires a separate workflow",
        });
      }

      if (!canTransitionOrder(currentStatus, nextStatus)) {
        throw new ApiError({
          statusCode: 409,
          code: "INVALID_ORDER_TRANSITION",
          message: `Cannot change order from ${currentStatus} to ${nextStatus}`,
        });
      }

      ensureOrderNotRestored(order);

      const payment = getOrderPayment(order);

      if (!canFulfillOrder(payment, nextStatus)) {
        throw new ApiError({
          statusCode: 409,
          code: "ORDER_PAYMENT_NOT_ELIGIBLE",
          message: "Payment is not eligible for this order status",
        });
      }

      const updateData = {
        status: nextStatus,
      };

      if (nextStatus === "SHIPPED") {
        updateData.courierName = data.courierName?.trim();
        updateData.trackingNumber = data.trackingNumber?.trim();
      }

      if (requiresTracking(nextStatus)) {
        const courierName = updateData.courierName ?? order.courierName;

        const trackingNumber =
          updateData.trackingNumber ?? order.trackingNumber;

        if (!courierName?.trim() || !trackingNumber?.trim()) {
          throw new ApiError({
            statusCode: 400,
            code: "TRACKING_REQUIRED",
            message: "Courier name and tracking number are required",
          });
        }
      }

      const result = await adminOrderRepository.updateStatus(
        id,
        currentStatus,
        updateData,
        tx,
      );

      if (result.count !== 1) {
        throw new ApiError({
          statusCode: 409,
          code: "ORDER_CONFLICT",
          message: "Order status has changed",
        });
      }

      await adminOrderRepository.createStatusHistory(
        {
          orderId: id,
          previousStatus: currentStatus,
          newStatus: nextStatus,
          changedById: adminId,
          note: data.note ?? null,
        },
        tx,
      );

      await adminOrderRepository.createAuditLog(
        {
          actorId: adminId,
          orderId: id,
          action: "STATUS_CHANGE",

          description: `Order status changed from ${currentStatus} to ${nextStatus}`,

          metadata: {
            previousStatus: currentStatus,
            newStatus: nextStatus,
            note: data.note ?? null,

            ...(nextStatus === "SHIPPED" && {
              courierName: updateData.courierName,
              trackingNumber: updateData.trackingNumber,
            }),
          },
        },
        tx,
      );

      const updatedOrder = await getOrderOrThrow(id, tx);

      const [enrichedOrder] = await attachCustomers([updatedOrder], tx);

      return formatAdminOrderResponse(enrichedOrder);
    });
  },

  async updateOrderTracking(id, data, adminId) {
    return runTransaction(async (tx) => {
      const order = await lockOrder(id, tx);

      const allowedStatuses = ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

      if (!allowedStatuses.includes(order.status)) {
        throw new ApiError({
          statusCode: 409,
          code: "TRACKING_UPDATE_NOT_ALLOWED",
          message: "Tracking cannot be updated for this order status",
        });
      }

      ensureOrderNotRestored(order);

      const courierName = data.courierName.trim();
      const trackingNumber = data.trackingNumber.trim();

      if (
        order.courierName === courierName &&
        order.trackingNumber === trackingNumber
      ) {
        const [enrichedOrder] = await attachCustomers([order], tx);

        return formatAdminOrderResponse(enrichedOrder);
      }

      const result = await adminOrderRepository.updateTracking(
        id,
        order.status,
        {
          courierName,
          trackingNumber,
        },
        tx,
      );

      if (result.count !== 1) {
        throw new ApiError({
          statusCode: 409,
          code: "ORDER_CONFLICT",
          message: "Order has changed",
        });
      }

      await adminOrderRepository.createAuditLog(
        {
          actorId: adminId,
          orderId: id,
          action: "UPDATE",

          description: "Order shipment information corrected",

          metadata: {
            previous: {
              courierName: order.courierName ?? null,
              trackingNumber: order.trackingNumber ?? null,
            },

            updated: {
              courierName,
              trackingNumber,
            },

            reason: data.reason,
          },
        },
        tx,
      );

      const updatedOrder = await getOrderOrThrow(id, tx);

      const [enrichedOrder] = await attachCustomers([updatedOrder], tx);

      return formatAdminOrderResponse(enrichedOrder);
    });
  },

  async cancelOrder(id, data, adminId) {
    return adminOrderCancellationService.cancelOrder(id, data, adminId);
  },

  async collectCodPayment(id, data, adminId) {
    return adminCodPaymentService.collectPayment(id, data, adminId);
  },
};
