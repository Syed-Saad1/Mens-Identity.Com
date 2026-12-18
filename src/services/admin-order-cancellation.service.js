import "server-only";

import { adminOrderRepository } from "@/repositories/admin-order.repository";
import { orderRepository } from "@/repositories/order.repository";
import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";

import { inventoryService } from "@/services/inventory.service";
import { paymentReconciliationService } from "@/services/payment-reconciliation.service";

import { ApiError } from "@/utils/api/api-error";
import { runTransaction } from "@/utils/database/run-transaction";

import { canCancelOrder } from "@/utils/order-transition.utils";

function validateCancellation(order) {
  if (!order) {
    throw new ApiError({
      status: 404,
      code: "Order not found",
      message: "ORDER_NOT_FOUND",
    });
  }

  if (!canCancelOrder(order.status)) {
    throw new ApiError({
      status: 409,
      code: "Order cannot be cancelled at its current status",
      message: "ORDER_CANCELLATION_NOT_ALLOWED",
    });
  }

  if (order.inventoryRestoredAt) {
    throw new ApiError({
      status: 409,
      code: "Order inventory has already been restored",
      message: "INVENTORY_ALREADY_RESTORED",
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

  if (
    payment.amount !== order.totalAmount ||
    payment.currency !== order.currency
  ) {
    throw new ApiError({
      status: 409,
      code: "Order and payment amounts do not match",
      message: "PAYMENT_AMOUNT_MISMATCH",
    });
  }

  if (payment.status === "PAID") {
    throw new ApiError({
      status: 409,
      code: "Paid orders require a refund workflow",
      message: "REFUND_REQUIRED",
    });
  }

  if (payment.method === "COD" && payment.status === "PENDING") {
    return payment;
  }

  if (
    payment.method === "STRIPE" &&
    ["PENDING", "FAILED"].includes(payment.status)
  ) {
    return payment;
  }

  throw new ApiError({
    status: 409,
    code: "Payment requires manual reconciliation",
    message: "PAYMENT_RECONCILIATION_REQUIRED",
  });
}

async function inspectPaymentAttempts(payment) {
  const attempts = await paymentAttemptRepository.findByPaymentId(payment.id);

  if (payment.method === "COD") {
    if (attempts.length > 0) {
      throw new ApiError({
        status: 409,
        code: "Unexpected payment attempts for COD",
        message: "PAYMENT_RECONCILIATION_REQUIRED",
      });
    }

    return attempts;
  }

  for (const attempt of attempts) {
    if (attempt.status === "SUCCEEDED") {
      throw new ApiError({
        status: 409,
        code: "Payment has already succeeded",
        message: "PAYMENT_ALREADY_COMPLETED",
      });
    }

    const result = await paymentReconciliationService.inspectAttempt(
      attempt.id,
    );

    if (result.state === "PAID") {
      throw new ApiError({
        status: 409,
        code: "Stripe payment has already succeeded",
        message: "PAYMENT_ALREADY_COMPLETED",
      });
    }

    if (result.state !== "EXPIRED") {
      throw new ApiError({
        status: 409,
        code: "Stripe checkout must be safely expired before cancellation",
        message: "PAYMENT_RECONCILIATION_REQUIRED",
      });
    }
  }

  return attempts;
}

function haveAttemptsChanged(previous, current) {
  if (previous.length !== current.length) {
    return true;
  }

  const previousMap = new Map(previous.map((attempt) => [attempt.id, attempt]));

  return current.some((attempt) => {
    const old = previousMap.get(attempt.id);

    if (!old) return true;

    return (
      old.status !== attempt.status ||
      old.stripeCheckoutSessionId !== attempt.stripeCheckoutSessionId ||
      old.stripePaymentIntentId !== attempt.stripePaymentIntentId ||
      new Date(old.updatedAt).getTime() !==
        new Date(attempt.updatedAt).getTime()
    );
  });
}

export const adminOrderCancellationService = {
  async cancelOrder(id, data, adminId) {
    const initialOrder = await adminOrderRepository.findById(id);

    const initialPayment = validateCancellation(initialOrder);

    const inspectedAttempts = await inspectPaymentAttempts(initialPayment);

    return runTransaction(async (tx) => {
      const lock = await orderRepository.lockForPayment(id, tx);

      if (lock.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "Unable to lock order",
          message: "ORDER_CONFLICT",
        });
      }

      const order = await adminOrderRepository.findById(id, tx);

      const payment = validateCancellation(order);

      if (
        order.status !== initialOrder.status ||
        payment.id !== initialPayment.id ||
        payment.method !== initialPayment.method ||
        payment.status !== initialPayment.status ||
        payment.amount !== initialPayment.amount ||
        payment.currency !== initialPayment.currency
      ) {
        throw new ApiError({
          status: 409,
          code: "Order or payment has changed",
          message: "ORDER_CONFLICT",
        });
      }

      const currentAttempts = await paymentAttemptRepository.findByPaymentId(
        payment.id,
        tx,
      );

      if (haveAttemptsChanged(inspectedAttempts, currentAttempts)) {
        throw new ApiError({
          status: 409,
          code: "Payment attempts have changed",
          message: "PAYMENT_ATTEMPT_CONFLICT",
        });
      }

      const items = order.items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      }));

      if (!items.length) {
        throw new ApiError({
          status: 409,
          code: "Order contains no inventory items",
          message: "INVALID_ORDER_ITEMS",
        });
      }

      const result = await adminOrderRepository.cancelOrder(
        id,
        order.status,
        tx,
      );

      if (result.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "Order cancellation conflict",
          message: "ORDER_CONFLICT",
        });
      }

      await inventoryService.restoreInventory(items, tx);

      for (const attempt of currentAttempts) {
        if (attempt.status !== "EXPIRED") {
          await tx.paymentAttempt.update({
            where: {
              id: attempt.id,
            },

            data: {
              status: "EXPIRED",
            },
          });
        }
      }

      await paymentRepository.update(
        payment.id,
        {
          status: "CANCELLED",
        },
        tx,
      );

      await adminOrderRepository.createStatusHistory(
        {
          orderId: id,
          previousStatus: order.status,
          newStatus: "CANCELLED",
          changedById: adminId,
          note: data.reason,
        },
        tx,
      );

      await adminOrderRepository.createAuditLog(
        {
          actorId: adminId,
          orderId: id,
          action: "STATUS_CHANGE",

          description: "Order cancelled and inventory restored",

          metadata: {
            previousStatus: order.status,
            newStatus: "CANCELLED",
            paymentId: payment.id,
            paymentMethod: payment.method,
            previousPaymentStatus: payment.status,
            newPaymentStatus: "CANCELLED",
            reason: data.reason,
            restoredItems: items,
          },
        },
        tx,
      );

      return {
        orderId: id,
        orderNumber: order.orderNumber,
        status: "CANCELLED",
        paymentStatus: "CANCELLED",
        inventoryRestored: true,
      };
    });
  },
};
