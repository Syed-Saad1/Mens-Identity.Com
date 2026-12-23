import "server-only";

import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";
import { orderRepository } from "@/repositories/order.repository";

import { paymentReconciliationService } from "@/services/payment-reconciliation.service";
import { paymentSynchronizationService } from "@/services/payment-synchronization.service";
import { hasEnoughPaymentTime } from "@/utils/payment-retry.utils";
import { runTransaction } from "@/utils/database/run-transaction";
import { ApiError } from "@/utils/api/api-error";

function retryError(code, message, status = 409) {
  return new ApiError({
    status,
    code,
    message,
  });
}

function validateRetryEligibility(payment) {
  if (!payment) {
    throw retryError("PAYMENT_NOT_FOUND", "Payment not found", 404);
  }

  if (
    payment.method !== "STRIPE" ||
    !["PENDING", "FAILED"].includes(payment.status) ||
    payment.order.status !== "PENDING" ||
    payment.order.inventoryRestoredAt
  ) {
    throw retryError(
      "PAYMENT_RETRY_NOT_ALLOWED",
      "This payment cannot be retried",
    );
  }

  if (
    !payment.order.paymentExpiresAt ||
    new Date(payment.order.paymentExpiresAt).getTime() <= Date.now()
  ) {
    throw retryError(
      "PAYMENT_DEADLINE_EXPIRED",
      "Order payment deadline has expired",
    );
  }
}

export const paymentRetryService = {
  async prepareRetry(userId, orderId) {
    const synchronization =
      await paymentSynchronizationService.synchronizePayment(userId, orderId);

    if (synchronization.status === "PAID") {
      return {
        action: "ALREADY_PAID",
        orderId,
        paymentId: synchronization.paymentId,
      };
    }

    const payment = await paymentRepository.findByOrderId(orderId, userId);

    validateRetryEligibility(payment);
    validateRetryEligibility(payment);

    const attempts = await paymentAttemptRepository.findByPaymentId(payment.id);

    const latestAttempt = attempts[0];

    if (!latestAttempt) {
      return { action: "CREATE_SESSION" };
    }

    const verifiedAttempts = [];

    for (const attempt of attempts) {
      const result = await paymentReconciliationService.inspectAttempt(
        attempt.id,
      );

      if (result.state === "PAID") {
        throw retryaError(
          "PAYMENT_ALREADY_COMPLETED",
          "Payment has succeeded. Synchronization is required.",
        );
      }

      if (
        result.state === "OPEN" &&
        attempt.id === latestAttempt.id &&
        attempt.status === "OPEN"
      ) {
        verifiedAttempts.push({
          attempt,
          state: "OPEN",
        });

        continue;
      }

      if (result.state !== "EXPIRED") {
        throw retryError(
          "PAYMENT_RECONCILIATION_REQUIRED",
          "Previous payment attempt requires reconciliation",
        );
      }

      verifiedAttempts.push({
        attempt,
        state: "EXPIRED",
      });
    }

    return runTransaction(async (tx) => {
      const lock = await orderRepository.lockForPayment(orderId, tx);

      if (lock.count !== 1) {
        throw retryError("PAYMENT_LOCK_FAILED", "Unable to lock payment order");
      }

      const currentPayment = await paymentRepository.findByOrderId(
        orderId,
        userId,
        tx,
      );

      validateRetryEligibility(currentPayment);

      const currentAttempts = await paymentAttemptRepository.findByPaymentId(
        currentPayment.id,
        tx,
      );

      if (
        currentPayment.id !== payment.id ||
        currentAttempts.length !== attempts.length ||
        currentAttempts.some((attempt, index) => {
          const previous = attempts[index];

          return (
            attempt.id !== previous.id ||
            attempt.status !== previous.status ||
            attempt.stripeCheckoutSessionId !==
              previous.stripeCheckoutSessionId ||
            attempt.stripePaymentIntentId !== previous.stripePaymentIntentId ||
            attempt.updatedAt.getTime() !== previous.updatedAt.getTime()
          );
        })
      ) {
        throw retryError(
          "PAYMENT_STATE_CHANGED",
          "Payment state changed. Please try again.",
        );
      }

      for (const item of verifiedAttempts) {
        if (item.state === "EXPIRED") {
          if (item.attempt.status === "SUCCEEDED") {
            throw retryError(
              "PAYMENT_STATE_CONFLICT",
              "Payment requires manual reconciliation",
            );
          }

          if (item.attempt.status !== "EXPIRED") {
            await paymentAttemptRepository.update(
              item.attempt.id,
              {
                status: "EXPIRED",
                failureReason: "Stripe Checkout Session expired",
              },
              tx,
            );
          }
        }
      }

      if (verifiedAttempts[0]?.state === "OPEN") {
        return {
          action: "REUSE_SESSION",
          attemptId: latestAttempt.id,
        };
      }

      if (!hasEnoughPaymentTime(currentPayment.order.paymentExpiresAt)) {
        return {
          action: "DEADLINE_TOO_CLOSE",
        };
      }

      return {
        action: "CREATE_SESSION",
      };
    });
  },
};
