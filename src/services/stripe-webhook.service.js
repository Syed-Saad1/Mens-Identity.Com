import "server-only";

import { stripe } from "@/lib/stripe";

import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";
import { stripeWebhookRepository } from "@/repositories/stripe-webhook.repository";
import { orderRepository } from "@/repositories/order.repository";
import { ApiError } from "@/utils/api/api-error";
import { toStripeAmount } from "@/utils/stripe.utils";
import { runTransaction } from "@/utils/database/run-transaction";

function paymentError(code, message, status = 409) {
  return new ApiError({
    code,
    message,
    status,
  });
}

function getPaymentIntentId(session) {
  return typeof session.payment_intent === "string"
    ? session.payment_intent
    : (session.payment_intent?.id ?? null);
}

function validateStripeSession(session, attempt) {
  const payment = attempt.payment;
  const order = payment?.order;

  if (!payment || !order) {
    throw paymentError(
      "PAYMENT_RELATION_MISSING",
      "Associated payment or order not found",
    );
  }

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
    throw paymentError(
      "STRIPE_CHECKOUT_SESSION_CONFLICT",
      "Stripe Checkout Session mismatch",
    );
  }
}

async function verifyStripePaymentIntent(session) {
  const paymentIntentId = getPaymentIntentId(session);

  if (!paymentIntentId) {
    throw paymentError(
      "STRIPE_PAYMENT_INTENT_MISSING",
      "Stripe Payment Intent is missing",
    );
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
    throw paymentError(
      "STRIPE_PAYMENT_INTENT_VERIFICATION_FAILED",
      "Stripe Payment Intent verification failed",
    );
  }

  

  return paymentIntent;
}

async function handleSuccessfulPayment(
  session,
  attempt,
  verifiedPaymentIntent,
  eventCreatedAt,
  tx,
) {
  const payment = attempt.payment;
  const order = payment.order;

  

  if (session.status !== "complete" || session.payment_status !== "paid") {
    throw paymentError(
      "STRIPE_PAYMENT_NOT_COMPLETED",
      "Stripe payment is not completed",
    );
  }

  const paymentIntentId = getPaymentIntentId(session);

  if (!paymentIntentId || verifiedPaymentIntent?.id !== paymentIntentId) {
    throw paymentError(
      "STRIPE_PAYMENT_INTENT_MISMATCH",
      "Verified Payment Intent does not match the session",
    );
  }

  if (
    attempt.stripePaymentIntentId &&
    attempt.stripePaymentIntentId !== paymentIntentId
  ) {
    throw paymentError(
      "STRIPE_PAYMENT_INTENT_CONFLICT",
      "Unexpected Stripe payment intent",
    );
  }

  if (payment.status === "PAID") {
    if (
      attempt.status === "SUCCEEDED" &&
      attempt.stripePaymentIntentId === paymentIntentId &&
      payment.transactionRef === paymentIntentId
    ) {
      return { alreadyProcessed: true };
    }

    throw paymentError(
      "DUPLICATE_PAYMENT_DETECTED",
      "Possible duplicate payment. Reconciliation required.",
    );
  }

  if (
    order.status !== "PENDING" ||
    order.inventoryRestoredAt ||
    !["PENDING", "FAILED"].includes(payment.status) ||
    !["CREATED", "OPEN", "PROCESSING"].includes(attempt.status)
  ) {
    throw paymentError(
      "PAYMENT_RECONCILIATION_REQUIRED",
      "Unexpected successful payment. Reconciliation required.",
    );
  }

  const paidAt = eventCreatedAt;
  const verifiedAt = new Date();

  const updatedAttempt = await paymentAttemptRepository.update(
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

  

  const updatedPayment = await paymentRepository.update(
    payment.id,
    {
      status: "PAID",
      transactionRef: paymentIntentId,
      paidAt,
      verifiedAt,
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

  

  return { paymentUpdated: true };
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
  async synchronizeVerifiedPayment(attemptId) {
    const initialAttempt = await paymentAttemptRepository.findById(attemptId);

    if (!initialAttempt?.stripeCheckoutSessionId) {
      throw paymentError(
        "PAYMENT_ATTEMPT_NOT_FOUND",
        "Payment attempt or Stripe session not found",
        404,
      );
    }

    const session = await stripe.checkout.sessions.retrieve(
      initialAttempt.stripeCheckoutSessionId,
    );

    if (session.status !== "complete" || session.payment_status !== "paid") {
      throw paymentError(
        "STRIPE_PAYMENT_NOT_COMPLETED",
        "Stripe payment is not completed",
      );
    }

    const verifiedPaymentIntent = await verifyStripePaymentIntent(session);
    const paidAt = new Date(verifiedPaymentIntent.created * 1000);

    if (!Number.isFinite(paidAt.getTime())) {
      throw paymentError(
        "INVALID_STRIPE_PAYMENT_TIMESTAMP",
        "Stripe payment timestamp is invalid",
      );
    }

    return runTransaction(async (tx) => {
      const currentAttempt = await paymentAttemptRepository.findById(
        attemptId,
        tx,
      );

      if (!currentAttempt?.payment?.order) {
        throw paymentError(
          "PAYMENT_ATTEMPT_NOT_FOUND",
          "Payment attempt not found",
          404,
        );
      }

      const orderId = currentAttempt.payment.order.id;
      const lock = await orderRepository.lockForPayment(orderId, tx);

      if (lock.count !== 1) {
        throw paymentError(
          "PAYMENT_ORDER_LOCK_FAILED",
          "Unable to lock payment order",
        );
      }

      const attempt = await paymentAttemptRepository.findById(attemptId, tx);

      if (!attempt?.payment?.order) {
        throw paymentError(
          "PAYMENT_ATTEMPT_NOT_FOUND",
          "Payment attempt not found",
          404,
        );
      }

      validateStripeSession(session, attempt);

      return handleSuccessfulPayment(
        session,
        attempt,
        verifiedPaymentIntent,
        paidAt,
        tx,
      );
    });
  },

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
      throw paymentError(
        "INVALID_PAYMENT_ATTEMPT_METADATA",
        "Invalid payment attempt metadata",
        400,
      );
    }

    if (event.livemode !== session.livemode) {
      throw paymentError(
        "STRIPE_MODE_MISMATCH",
        "Stripe event and session mode do not match",
      );
    }

    const processedEvent = await stripeWebhookRepository.findByEventId(
      event.id,
    );

    if (processedEvent) {
      return { duplicate: true };
    }

    let verifiedPaymentIntent = null;
    let eventCreatedAt = null;

    if (event.type === "checkout.session.completed") {
      if (session.status !== "complete" || session.payment_status !== "paid") {
        throw paymentError(
          "STRIPE_PAYMENT_NOT_COMPLETED",
          "Stripe payment is not completed",
        );
      }

      if (!Number.isSafeInteger(event.created) || event.created <= 0) {
        throw paymentError(
          "INVALID_STRIPE_EVENT_TIMESTAMP",
          "Invalid Stripe event timestamp",
        );
      }

      eventCreatedAt = new Date(event.created * 1000);

      if (!Number.isFinite(eventCreatedAt.getTime())) {
        throw paymentError(
          "INVALID_STRIPE_EVENT_TIMESTAMP",
          "Invalid Stripe event timestamp",
        );
      }

      verifiedPaymentIntent = await verifyStripePaymentIntent(session);
    }

    const result = await runTransaction(async (tx) => {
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

      if (!existingAttempt?.payment?.order) {
        throw paymentError(
          "PAYMENT_ATTEMPT_NOT_FOUND",
          "Payment attempt or associated order not found",
          404,
        );
      }

      const orderId = existingAttempt.payment.order.id;

      const lock = await orderRepository.lockForPayment(orderId, tx);

      if (lock.count !== 1) {
        throw paymentError(
          "PAYMENT_ORDER_LOCK_FAILED",
          "Unable to lock payment order",
        );
      }

      const attempt = await paymentAttemptRepository.findById(attemptId, tx);

      if (!attempt?.payment?.order) {
        throw paymentError(
          "PAYMENT_ATTEMPT_NOT_FOUND",
          "Payment attempt not found",
          404,
        );
      }

      validateStripeSession(session, attempt);

      if (event.type === "checkout.session.completed") {
        await handleSuccessfulPayment(
          session,
          attempt,
          verifiedPaymentIntent,
          eventCreatedAt,
          tx,
        );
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

    

    return result;
  },

  async recoverPayment(eventId) {
    if (typeof eventId !== "string" || !/^evt_[a-zA-Z0-9]+$/.test(eventId)) {
      throw paymentError(
        "INVALID_STRIPE_EVENT_ID",
        "Invalid Stripe event ID",
        400,
      );
    }

    const event = await stripe.events.retrieve(eventId);

    if (event.type !== "checkout.session.completed") {
      throw paymentError(
        "UNSUPPORTED_RECOVERY_EVENT",
        "Unsupported recovery event",
      );
    }

    if (event.livemode !== false) {
      throw paymentError(
        "LIVE_PAYMENT_RECOVERY_NOT_ALLOWED",
        "Only sandbox payment recovery is allowed",
        403,
      );
    }

    const originalSession = event.data.object;

    const session = await stripe.checkout.sessions.retrieve(originalSession.id);

    if (
      session.id !== originalSession.id ||
      session.livemode !== false ||
      session.status !== "complete" ||
      session.payment_status !== "paid" ||
      !session.metadata?.attemptId ||
      session.metadata.attemptId !== originalSession.metadata?.attemptId ||
      session.metadata.paymentId !== originalSession.metadata?.paymentId ||
      session.metadata.orderId !== originalSession.metadata?.orderId
    ) {
      throw paymentError(
        "STRIPE_SESSION_RECOVERY_FAILED",
        "Stripe session recovery verification failed",
      );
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
