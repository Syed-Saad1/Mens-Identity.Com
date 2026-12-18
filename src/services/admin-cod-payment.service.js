import "server-only";

import { adminOrderRepository } from "@/repositories/admin-order.repository";
import { orderRepository } from "@/repositories/order.repository";
import { paymentRepository } from "@/repositories/payment.repository";

import { ApiError } from "@/utils/api/api-error";
import { runTransaction } from "@/utils/database/run-transaction";

function validateCodCollection(order, data) {
  if (!order) {
    throw new ApiError({
      status: 404,
      code: "Order not found",
      message: "ORDER_NOT_FOUND",
    });
  }

  if (order.status !== "OUT_FOR_DELIVERY") {
    throw new ApiError({
      status: 409,
      code: "Order must be out for delivery",
      message: "COD_COLLECTION_NOT_ALLOWED",
    });
  }

  if (order.inventoryRestoredAt) {
    throw new ApiError({
      status: 409,
      code: "Order inventory has already been restored",
      message: "ORDER_INVENTORY_RESTORED",
    });
  }

  if (!order.courierName?.trim() || !order.trackingNumber?.trim()) {
    throw new ApiError({
      status: 409,
      code: "Shipment information is missing",
      message: "TRACKING_REQUIRED",
    });
  }

  const payments = order.verifiedPayments ?? [];

  if (payments.length !== 1) {
    throw new ApiError({
      status: 409,
      code: "Order payment requires reconciliation",
      message: "INVALID_ORDER_PAYMENT",
    });
  }

  const payment = payments[0];

  if (payment.method !== "COD") {
    throw new ApiError({
      status: 409,
      code: "Only COD payments can be collected manually",
      message: "INVALID_PAYMENT_METHOD",
    });
  }

  if (payment.status === "PAID") {
    throw new ApiError({
      status: 409,
      code: "COD payment has already been collected",
      message: "PAYMENT_ALREADY_COLLECTED",
    });
  }

  if (payment.status !== "PENDING") {
    throw new ApiError({
      status: 409,
      code: "Payment is not eligible for collection",
      message: "INVALID_PAYMENT_STATUS",
    });
  }

  if (
    payment.amount !== order.totalAmount ||
    payment.currency !== order.currency ||
    order.currency !== "PKR" ||
    data.collectedAmount !== payment.amount
  ) {
    throw new ApiError({
      status: 409,
      code: "Collected amount or currency does not match the order",
      message: "PAYMENT_AMOUNT_MISMATCH",
    });
  }

  return payment;
}

export const adminCodPaymentService = {
  async collectPayment(id, data, adminId) {
    return runTransaction(async (tx) => {
      const existingOrder = await adminOrderRepository.findById(id, tx);

      if (!existingOrder) {
        throw new ApiError({
          status: 404,
          code: "Order not found",
          message: "ORDER_NOT_FOUND",
        });
      }

      const lock = await orderRepository.lockForPayment(id, tx);

      if (lock.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "Unable to lock order",
          message: "ORDER_CONFLICT",
        });
      }

      const order = await adminOrderRepository.findById(id, tx);

      const payment = validateCodCollection(order, data);

      const attemptCount = await tx.paymentAttempt.count({
        where: {
          paymentId: payment.id,
        },
      });

      if (attemptCount > 0) {
        throw new ApiError({
          status: 409,
          code: "Unexpected payment attempts for COD",
          message: "PAYMENT_RECONCILIATION_REQUIRED",
        });
      }

      const now = new Date();

      const result = await tx.payment.updateMany({
        where: {
          id: payment.id,
          orderId: id,
          method: "COD",
          status: "PENDING",
          amount: data.collectedAmount,
          currency: "PKR",
        },

        data: {
          status: "PAID",

          transactionRef: data.transactionRef ?? null,

          verifiedById: adminId,

          verifiedAt: now,

          paidAt: now,

          rejectionReason: null,
        },
      });

      if (result.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "Payment state has changed",
          message: "PAYMENT_CONFLICT",
        });
      }

      await adminOrderRepository.createAuditLog(
        {
          actorId: adminId,
          orderId: id,

          action: "PAYMENT_VERIFY",

          description: "Cash on Delivery payment collection recorded",

          metadata: {
            paymentId: payment.id,

            paymentMethod: "COD",

            previousPaymentStatus: payment.status,

            newPaymentStatus: "PAID",

            collectedAmount: data.collectedAmount,

            currency: payment.currency,

            transactionRef: data.transactionRef ?? null,

            note: data.note ?? null,
          },
        },
        tx,
      );

      return {
        orderId: id,

        orderNumber: order.orderNumber,

        orderStatus: order.status,

        paymentId: payment.id,

        paymentMethod: "COD",

        paymentStatus: "PAID",

        collectedAmount: data.collectedAmount,

        currency: payment.currency,

        paidAt: now,

        verifiedById: adminId,
      };
    });
  },
};
