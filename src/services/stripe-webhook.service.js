import "server-only";
import { stripe } from "@/lib/stripe";
import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";
import { stripeWebhookRepository } from "@/repositories/stripe-webhook.repository";
import { orderRepository } from "@/repositories/order.repository";

import { toStripeAmount } from "@/utils/stripe.utils";
import { runTransaction } from "@/utils/database/run-transaction";

function validateStripeSession(session, attempt) {
  const payment = attempt.payment;
  const order = payment.order;

  if (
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

  if (
    attempt.stripeCheckoutSessionId &&
    attempt.stripeCheckoutSessionId !== session.id
  ) {
    throw new Error("Stripe Checkout Session mismatch");
  }
}

async function verifyStripePaymentIntent(session) {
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
  if (!paymentIntentId) {
    throw new Error("Stripe Payment Intent is missing");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (
    paymentIntent.id !== paymentIntentId ||
    paymentIntent.status !== "succeeded" ||
    paymentIntent.amount !== session.amount_total ||
    paymentIntent.amount_received !== session.amount_total ||
    paymentIntent.currency !== session.currency ||
    paymentIntent.livemode !== session.livemode ||
    paymentIntent.metadata?.orderId !== session.metadata?.orderId ||
    paymentIntent.metadata?.paymentId !== session.metadata?.paymentId ||
    paymentIntent.metadata?.attemptId !== session.metadata?.attemptId
  ) {
    throw new Error("Stripe Payment Intent verification failed");
  }

  return paymentIntent;
}

async function handleSuccessfulPayment(session, attempt, tx) {
  const payment = attempt.payment;
  const order = payment.order;

  if (session.status !== "complete" || session.payment_status !== "paid") {
    return;
  }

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
  if (!paymentIntentId) {
    throw new Error("Stripe Payment Intent is missing");
  }

  if (
    attempt.stripePaymentIntentId &&
    attempt.stripePaymentIntentId !== paymentIntentId
  ) {
    throw new Error("Stripe Payment Intent mismatch");
  }

  if (payment.status === "PAID") {
    if (attempt.status === "SUCCEEDED") {
      return;
    }

    throw new Error("Possible duplicate payment. Reconciliation required.");
  }

  if (
    order.status !== "PENDING" ||
    order.inventoryRestoredAt ||
    !["PENDING", "FAILED"].includes(payment.status) ||
    !["CREATED", "OPEN", "PROCESSING"].includes(attempt.status)
  ) {
    throw new Error("Unexpected successful payment. Reconciliation required.");
  }

  const paidAt = new Date();

  await paymentAttemptRepository.update(
    attempt.id,
    {
      stripeCheckoutSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
      status: "SUCCEEDED",
      completedAt: paidAt,
      failureReason: null,
    },
    tx,
  );

  await paymentRepository.update(
    payment.id,
    {
      status: "PAID",
      transactionRef: paymentIntentId,
      paidAt,
      verifiedAt: paidAt,
      rejectionReason: null,
    },
    tx,
  );

  await tx.auditLog.create({
    data: {
      action: "PAYMENT_VERIFY",
      entityType: "Payment",
      entityId: payment.id,
      orderId: order.id,
      description: "Payment verified automatically through Stripe",
      metadata: {
        provider: "STRIPE",
        attemptId: attempt.id,
        stripePaymentIntentId: paymentIntentId,
        stripeCheckoutSessionId: session.id,
      },
    },
  });
}

async function handleExpiredSession(session, attempt, tx) {
  if (session.status !== "expired" || session.payment_status !== "unpaid") {
    return;
  }

  if (
    attempt.payment.status === "PAID" ||
    attempt.status === "SUCCEEDED" ||
    attempt.status === "EXPIRED"
  ) {
    return;
  }

  await paymentAttemptRepository.update(
    attempt.id,
    {
      stripeCheckoutSessionId: session.id,
      status: "EXPIRED",
      failureReason: "Stripe Checkout Session expired",
    },
    tx,
  );
}

export const stripeWebhookService = {
  async processEvent(event) {
    const supportedEvents = [
      "checkout.session.completed",
      "checkout.session.expired",
    ];

    if (!supportedEvents.includes(event.type)) {
      return { ignored: true };
    }

    const session = event.data.object;

    const attemptId = session.metadata?.attemptId;

    if (!attemptId) {
      return { ignored: true };
    }

    if (!/^[a-fA-F0-9]{24}$/.test(attemptId)) {
      throw new Error("Invalid payment attempt metadata");
    }

    if (event.type === "checkout.session.completed") {
      if (session.status !== "complete" || session.payment_status !== "paid") {
        throw new Error("Stripe payment is not completed");
      }

      await verifyStripePaymentIntent(session);
    }

    return runTransaction(async (tx) => {
      const existingEvent = await stripeWebhookRepository.findByEventId(
        event.id,
        tx,
      );

      if (existingEvent) {
        return { duplicate: true };
      }

      const existingAttempt = await paymentAttemptRepository.findById(
        attemptId,
        tx,
      );

      if (!existingAttempt) {
        throw new Error("Payment attempt not found");
      }

      const orderId = existingAttempt.payment.order.id;

      const lock = await orderRepository.lockForPayment(orderId, tx);

      if (lock.count !== 1) {
        throw new Error("Unable to lock payment order");
      }

      const attempt = await paymentAttemptRepository.findById(attemptId, tx);

      if (!attempt) {
        throw new Error("Payment attempt not found");
      }

      validateStripeSession(session, attempt);

      if (event.type === "checkout.session.completed") {
        await handleSuccessfulPayment(session, attempt, tx);
      }

      if (event.type === "checkout.session.expired") {
        await handleExpiredSession(session, attempt, tx);
      }

      await stripeWebhookRepository.create(
        {
          stripeEventId: event.id,
          eventType: event.type,
        },
        tx,
      );

      return { processed: true };
    });
  },
  async recoverPayment(eventId) {
    if (!/^evt_[a-zA-Z0-9]+$/.test(eventId)) {
      throw new Error("Invalid Stripe event ID");
    }

    const event = await stripe.events.retrieve(eventId);

    if (event.type !== "checkout.session.completed") {
      throw new Error("Unsupported recovery event");
    }

    if (event.livemode !== false) {
      throw new Error("Only sandbox payment recovery is allowed");
    }

    const originalSession = event.data.object;

    const session = await stripe.checkout.sessions.retrieve(originalSession.id);

    if (
      session.livemode !== false ||
      session.status !== "complete" ||
      session.payment_status !== "paid" ||
      !session.metadata?.attemptId ||
      session.metadata.attemptId !== originalSession.metadata?.attemptId ||
      session.metadata.paymentId !== originalSession.metadata?.paymentId ||
      session.metadata.orderId !== originalSession.metadata?.orderId
    ) {
      throw new Error("Stripe session recovery verification failed");
    }

    return stripeWebhookService.processEvent({
      ...event,
      data: {
        ...event.data,
        object: session,
      },
    });
  },
};
