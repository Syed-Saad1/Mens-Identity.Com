import "server-only";

import { orderRepository } from "@/repositories/order.repository";
import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";
import { inventoryService } from "@/services/inventory.service";
import { runTransaction } from "@/utils/database/run-transaction";
import { paymentReconciliationService } from "@/services/payment-reconciliation.service";

export const orderExpirationService = {
  async inspectExpiredOrder(orderId, userId) {
    const payment = await paymentRepository.findByOrderId(orderId, userId);

    if (!payment) {
      return {
        orderId,
        canCancel: false,
        reason: "PAYMENT_NOT_FOUND",
      };
    }

    const order = payment.order;

    if (
      payment.method !== "STRIPE" ||
      order.status !== "PENDING" ||
      order.inventoryRestoredAt ||
      !["PENDING", "FAILED"].includes(payment.status)
    ) {
      return {
        orderId,
        canCancel: false,
        reason: "ORDER_NOT_ELIGIBLE",
      };
    }

    if (
      !order.paymentExpiresAt ||
      order.paymentExpiresAt.getTime() > Date.now()
    ) {
      return {
        orderId,
        canCancel: false,
        reason: "DEADLINE_NOT_EXPIRED",
      };
    }

    const attempts = await paymentAttemptRepository.findByPaymentId(payment.id);

    for (const attempt of attempts) {
      if (attempt.status === "SUCCEEDED") {
        return {
          orderId,
          canCancel: false,
          reason: "PAYMENT_STATE_CONFLICT",
        };
      }

      const result = await paymentReconciliationService.inspectAttempt(
        attempt.id,
      );

      if (result.state === "PAID") {
        return {
          orderId,
          canCancel: false,
          reason: "PAYMENT_ALREADY_COMPLETED",
          attemptId: attempt.id,
        };
      }

      if (result.state !== "EXPIRED") {
        return {
          orderId,
          canCancel: false,
          reason: "PAYMENT_RECONCILIATION_REQUIRED",
          attemptId: attempt.id,
          state: result.state,
        };
      }
    }

    return {
      orderId,
      paymentId: payment.id,
      canCancel: true,
      reason: "PAYMENT_DEADLINE_EXPIRED",
      attempts,
    };
  },

  async findExpiredOrders(limit = 50) {
    return orderRepository.findExpiredStripeOrders(limit);
  },

  async cancelExpiredOrder(orderId, userId) {
    const inspection = await orderExpirationService.inspectExpiredOrder(
      orderId,
      userId,
    );

    if (!inspection.canCancel) {
      return {
        orderId,
        cancelled: false,
        reason: inspection.reason,
      };
    }

    return runTransaction(async (tx) => {
      const lock = await orderRepository.lockForPayment(orderId, tx);

      if (lock.count !== 1) {
        throw new Error("Unable to lock order");
      }

      const payment = await paymentRepository.findByOrderId(
        orderId,
        userId,
        tx,
      );

      if (!payment || payment.id !== inspection.paymentId) {
        throw new Error("Payment state changed");
      }

      const order = payment.order;

      if (
        payment.method !== "STRIPE" ||
        !["PENDING", "FAILED"].includes(payment.status) ||
        order.status !== "PENDING" ||
        order.inventoryRestoredAt ||
        !order.paymentExpiresAt ||
        order.paymentExpiresAt.getTime() > Date.now()
      ) {
        return {
          orderId,
          cancelled: false,
          reason: "ORDER_STATE_CHANGED",
        };
      }

      // Ensure the order has exactly one logical payment.
      const paymentCount = await tx.payment.count({
        where: { orderId },
      });

      if (paymentCount !== 1) {
        throw new Error("Unexpected order payment count");
      }

      const currentAttempts = await paymentAttemptRepository.findByPaymentId(
        payment.id,
        tx,
      );

      const previousAttempts = inspection.attempts;

      const attemptsChanged =
        currentAttempts.length !== previousAttempts.length ||
        currentAttempts.some((attempt, index) => {
          const previous = previousAttempts[index];

          return (
            attempt.id !== previous.id ||
            attempt.status !== previous.status ||
            attempt.stripeCheckoutSessionId !==
              previous.stripeCheckoutSessionId ||
            attempt.stripePaymentIntentId !== previous.stripePaymentIntentId ||
            attempt.updatedAt.getTime() !== previous.updatedAt.getTime()
          );
        });

      if (attemptsChanged) {
        return {
          orderId,
          cancelled: false,
          reason: "PAYMENT_STATE_CHANGED",
        };
      }

      const items = await tx.orderItem.findMany({
        where: { orderId },
        select: {
          variantId: true,
          quantity: true,
        },
      });

      if (!items.length) {
        throw new Error("Order items not found");
      }

      const cancelledAt = new Date();

      const cancellation = await tx.order.updateMany({
        where: {
          id: orderId,
          status: "PENDING",
          paymentExpiresAt: {
            lte: cancelledAt,
          },
          OR: [
            { inventoryRestoredAt: null },
            { inventoryRestoredAt: { isSet: false } },
          ],
        },
        data: {
          status: "CANCELLED",
          inventoryRestoredAt: cancelledAt,
        },
      });

      if (cancellation.count !== 1) {
        throw new Error("Unable to claim order cancellation");
      }

      await inventoryService.restoreInventory(items, tx);

      for (const attempt of currentAttempts) {
        if (attempt.status !== "EXPIRED") {
          await paymentAttemptRepository.update(
            attempt.id,
            {
              status: "EXPIRED",
              failureReason: "Order payment deadline expired",
            },
            tx,
          );
        }
      }

      await paymentRepository.update(
        payment.id,
        {
          status: "CANCELLED",
        },
        tx,
      );

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          previousStatus: "PENDING",
          newStatus: "CANCELLED",
          note: "Order cancelled automatically due to payment expiration",
        },
      });

      await tx.auditLog.create({
        data: {
          action: "STATUS_CHANGE",
          entityType: "Order",
          entityId: orderId,
          orderId,
          description: "Expired Stripe order cancelled and inventory restored",
          metadata: {
            paymentId: payment.id,
            reason: "PAYMENT_DEADLINE_EXPIRED",
            inventoryRestored: true,
          },
        },
      });

      return {
        orderId,
        cancelled: true,
        inventoryRestored: true,
        cancelledAt,
      };
    });
  },

  async processExpiredOrders(limit = 10) {
    const orders = await orderExpirationService.findExpiredOrders(limit);

    const summary = {
      total: orders.length,
      cancelled: 0,
      skipped: 0,
      failed: 0,
      results: [],
    };

    for (const order of orders) {
      try {
        const result = await orderExpirationService.cancelExpiredOrder(
          order.id,
          order.userId,
        );

        if (result.cancelled) {
          summary.cancelled++;
        } else {
          summary.skipped++;
        }

        summary.results.push(result);
      } catch (error) {
        summary.failed++;

        console.error("Order expiration failed:", order.id, error.message);

        summary.results.push({
          orderId: order.id,
          cancelled: false,
          reason: "PROCESSING_FAILED",
        });
      }
    }

    return summary;
  },
};
