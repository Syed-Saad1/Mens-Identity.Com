import "server-only";

import { stripe } from "@/lib/stripe";

import { toStripeAmount } from "@/utils/stripe.utils";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";

function validateSession(session, attempt) {
  const payment = attempt.payment;
  const order = payment.order;

  if (
    session.id !== attempt.stripeCheckoutSessionId ||
    session.mode !== "payment" ||
    payment.method !== "STRIPE" ||
    session.metadata?.attemptId !== attempt.id ||
    session.metadata?.paymentId !== payment.id ||
    session.metadata?.orderId !== order.id ||
    session.client_reference_id !== order.id ||
    session.amount_total !== toStripeAmount(attempt.amount) ||
    attempt.amount !== payment.amount ||
    payment.amount !== order.totalAmount ||
    attempt.currency !== payment.currency ||
    payment.currency !== order.currency ||
    session.currency !== payment.currency.toLowerCase()
  ) {
    throw paymentError(
      "STRIPE_SESSION_MISMATCH",
      "Stripe session details do not match the order",
    );
  }
}

export const paymentReconciliationService = {
  async inspectAttempt(attemptId) {
    const attempt = await paymentAttemptRepository.findById(attemptId);

    if (!attempt) {
      throw new Error("Payment attempt not found");
    }

    if (!attempt.stripeCheckoutSessionId) {
      return {
        attemptId,
        state: "UNKNOWN",
        canRetry: false,
        reason: "Checkout Session ID is missing",
      };
    }

    const session = await stripe.checkout.sessions.retrieve(
      attempt.stripeCheckoutSessionId,
    );

    validateSession(session, attempt);

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
    if (
      currentAttempt.stripePaymentIntentId &&
      paymentIntentId &&
      currentAttempt.stripePaymentIntentId !== paymentIntentId
    ) {
      throw paymentError(
        "STRIPE_PAYMENT_INTENT_CONFLICT",
        "Unexpected Stripe payment intent",
      );
    }
    const paymentIntent = paymentIntentId
      ? await stripe.paymentIntents.retrieve(paymentIntentId)
      : null;

    if (
      attempt.stripePaymentIntentId &&
      attempt.stripePaymentIntentId !== paymentIntentId
    ) {
      throw new Error("Payment Intent mismatch");
    }

    if (
      paymentIntent &&
      (paymentIntent.id !== paymentIntentId ||
        paymentIntent.amount !== session.amount_total ||
        paymentIntent.currency !== session.currency ||
        paymentIntent.livemode !== session.livemode ||
        paymentIntent.metadata?.attemptId !== attempt.id ||
        paymentIntent.metadata?.paymentId !== attempt.payment.id ||
        paymentIntent.metadata?.orderId !== attempt.payment.order.id)
    ) {
      throw new Error("Payment Intent reconciliation mismatch");
    }

    const result = {
      attemptId,
      paymentId: attempt.payment.id,
      orderId: attempt.payment.order.id,
      sessionId: session.id,
      paymentIntentId: paymentIntentId ?? null,
      stripeSessionStatus: session.status,
      stripePaymentStatus: session.payment_status,
      stripePaymentIntentStatus: paymentIntent?.status ?? null,
      canRetry: false,
    };

    if (
      session.status === "complete" &&
      session.payment_status === "paid" &&
      paymentIntent?.status === "succeeded" &&
      paymentIntent.amount_received === session.amount_total
    ) {
      return {
        ...result,
        state: "PAID",
      };
    }

    if (
      session.status === "expired" &&
      session.payment_status === "unpaid" &&
      (!paymentIntent ||
        (paymentIntent.status === "canceled" &&
          paymentIntent.amount_received === 0))
    ) {
      return {
        ...result,
        state: "EXPIRED",
        canRetry: true,
      };
    }

    if (
      session.status === "open" &&
      session.payment_status === "unpaid" &&
      (!paymentIntent ||
        [
          "requires_payment_method",
          "requires_confirmation",
          "requires_action",
        ].includes(paymentIntent.status))
    ) {
      return {
        ...result,
        state: "OPEN",
      };
    }

    return {
      ...result,
      state: "RECONCILIATION_REQUIRED",
    };
  },
};
