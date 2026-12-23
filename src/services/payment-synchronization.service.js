import "server-only";

import { stripe } from "@/lib/stripe";

import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";

import { paymentReconciliationService } from "@/services/payment-reconciliation.service";
import { stripeWebhookService } from "@/services/stripe-webhook.service";

import { ApiError } from "@/utils/api/api-error";

function syncError(code, message, status = 409) {
  return new ApiError({
    status,
    code,
    message,
  });
}

export const paymentSynchronizationService = {
  async synchronizePayment(userId, orderId) {
    const payment = await paymentRepository.findByOrderId(orderId, userId);

    if (!payment) {
      throw syncError("PAYMENT_NOT_FOUND", "Payment not found", 404);
    }

    if (payment.method !== "STRIPE") {
      throw syncError(
        "INVALID_PAYMENT_METHOD",
        "This order does not support Stripe payments",
      );
    }

    if (payment.status === "PAID") {
      return {
        orderId,
        paymentId: payment.id,
        status: "PAID",
        alreadySynchronized: true,
      };
    }

    const attempts = await paymentAttemptRepository.findByPaymentId(payment.id);

    const paidAttempts = [];

    for (const attempt of attempts) {
      const result = await paymentReconciliationService.inspectAttempt(
        attempt.id,
      );

      if (result.state === "PAID") {
        paidAttempts.push(result);
      }
    }

    if (paidAttempts.length === 0) {
      return {
        orderId,
        paymentId: payment.id,
        status: payment.status,
        synchronized: false,
      };
    }

    if (paidAttempts.length > 1) {
      throw syncError(
        "DUPLICATE_PAYMENT_DETECTED",
        "Multiple successful payments require manual reconciliation",
      );
    }

    const verified = paidAttempts[0];

    if (verified.orderId !== orderId || verified.paymentId !== payment.id) {
      throw syncError(
        "PAYMENT_OWNERSHIP_MISMATCH",
        "Payment does not match the requested order",
      );
    }

    if (
      payment.order.status !== "PENDING" ||
      payment.order.inventoryRestoredAt ||
      !["PENDING", "FAILED"].includes(payment.status)
    ) {
      throw syncError(
        "PAYMENT_RECONCILIATION_REQUIRED",
        "Payment requires manual reconciliation",
      );
    }

    let completedEvent = null;

    for await (const event of stripe.events.list({
      type: "checkout.session.completed",
      created: {
        gte: Math.floor(new Date(payment.createdAt).getTime() / 1000),
      },
      limit: 100,
    })) {
      const session = event.data.object;

      if (
        session.id === verified.sessionId &&
        session.metadata?.orderId === orderId &&
        session.metadata?.paymentId === payment.id &&
        session.metadata?.attemptId === verified.attemptId &&
        session.payment_status === "paid" &&
        session.status === "complete"
      ) {
        completedEvent = event;
        break;
      }
    }

    if (!completedEvent) {
      throw syncError(
        "STRIPE_COMPLETION_EVENT_NOT_FOUND",
        "Payment succeeded but its completion event could not be recovered",
      );
    }

    await stripeWebhookService.recoverPayment(completedEvent.id);

    const updatedPayment = await paymentRepository.findByOrderId(
      orderId,
      userId,
    );

    if (
      updatedPayment?.status !== "PAID" ||
      updatedPayment.transactionRef !== verified.paymentIntentId
    ) {
      throw syncError(
        "PAYMENT_SYNCHRONIZATION_FAILED",
        "Unable to confirm payment synchronization",
      );
    }

    return {
      orderId,
      paymentId: updatedPayment.id,
      attemptId: verified.attemptId,
      status: "PAID",
      synchronized: true,
    };
  },
};
