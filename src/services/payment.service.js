import "server-only";

import { stripe } from "@/lib/stripe";
import { paymentRetryService } from "@/services/payment-retry.service";
import { paymentRepository } from "@/repositories/payment.repository";
import { paymentAttemptRepository } from "@/repositories/payment-attempt.repository";
import { orderRepository } from "@/repositories/order.repository";

import {
  toStripeAmount,
  generatePaymentIdempotencyKey,
} from "@/utils/stripe.utils";

import {
  STRIPE_CURRENCY,
  STRIPE_SESSION_EXPIRY_MINUTES,
} from "@/constants/payment.constants";

import { ApiError } from "@/utils/api/api-error";
import { runTransaction } from "@/utils/database/run-transaction";

function paymentError(code, message, statusCode = 409) {
  return new ApiError({
    code,
    message,
    statusCode,
  });
}

function validatePaymentEligibility(payment) {
  if (!payment) {
    throw paymentError("PAYMENT_NOT_FOUND", "Payment not found", 404);
  }

  if (payment.method !== "STRIPE") {
    throw paymentError(
      "INVALID_PAYMENT_METHOD",
      "This order does not support Stripe payments",
    );
  }
  if (payment.order.inventoryRestoredAt) {
    throw paymentError(
      "INVENTORY_ALREADY_RESTORED",
      "Payment is no longer allowed for this order",
    );
  }
  if (!["PENDING", "FAILED"].includes(payment.status)) {
    throw paymentError(
      "PAYMENT_NOT_ELIGIBLE",
      "This payment cannot be initiated",
    );
  }

  if (payment.order.status !== "PENDING") {
    throw paymentError(
      "ORDER_NOT_ELIGIBLE",
      "This order is not eligible for payment",
    );
  }

  if (
    payment.amount !== payment.order.totalAmount ||
    payment.currency !== "PKR" ||
    payment.order.currency !== payment.currency
  ) {
    throw paymentError(
      "PAYMENT_AMOUNT_MISMATCH",
      "Invalid payment amount or currency",
    );
  }

  if (
    !payment.order.paymentExpiresAt ||
    payment.order.paymentExpiresAt.getTime() <= Date.now()
  ) {
    throw paymentError(
      "PAYMENT_DEADLINE_EXPIRED",
      "The order payment deadline has expired",
    );
  }
}
async function preparePaymentAttempt(userId, orderId) {
  return runTransaction(async (tx) => {
    const existingPayment = await paymentRepository.findByOrderId(
      orderId,
      userId,
      tx,
    );

    if (!existingPayment) {
      throw paymentError("PAYMENT_NOT_FOUND", "Payment not found", 404);
    }

    const lock = await orderRepository.lockForPayment(orderId, tx);

    if (lock.count !== 1) {
      throw paymentError(
        "PAYMENT_LOCK_FAILED",
        "Unable to initiate payment. Please retry.",
      );
    }

    const payment = await paymentRepository.findByOrderId(orderId, userId, tx);

    validatePaymentEligibility(payment);

    const attempts = await paymentAttemptRepository.findByPaymentId(
      payment.id,
      tx,
    );

    const activeAttempts = attempts.filter((attempt) =>
      ["CREATED", "OPEN", "PROCESSING"].includes(attempt.status),
    );

    if (
      activeAttempts.length > 1 ||
      attempts.some((attempt) => attempt.status === "SUCCEEDED")
    ) {
      throw paymentError(
        "PAYMENT_RECONCILIATION_REQUIRED",
        "Payment attempt state requires reconciliation",
      );
    }

    const activeAttempt = activeAttempts[0];
    const latestAttempt = attempts[0];

    if (
      attempts.some(
        (attempt) =>
          attempt.id !== activeAttempt?.id && attempt.status !== "EXPIRED",
      )
    ) {
      throw paymentError(
        "PAYMENT_RECONCILIATION_REQUIRED",
        "Previous payment attempts must be reconciled",
      );
    }

    if (activeAttempt) {
      if (activeAttempt.id !== latestAttempt?.id) {
        throw paymentError(
          "PAYMENT_RECONCILIATION_REQUIRED",
          "Unexpected active payment attempt",
        );
      }

      return {
        payment,
        attempt: activeAttempt,
      };
    }

    const now = Math.floor(Date.now() / 1000);

    const deadline = Math.floor(
      payment.order.paymentExpiresAt.getTime() / 1000,
    );

    const expiresAt = now + STRIPE_SESSION_EXPIRY_MINUTES * 60 + 120;

    if (expiresAt > deadline) {
      throw paymentError(
        "INSUFFICIENT_PAYMENT_TIME",
        "Not enough time remains to start a payment session",
      );
    }

    const attempt = await paymentAttemptRepository.create(
      {
        paymentId: payment.id,
        attemptNumber: (latestAttempt?.attemptNumber ?? 0) + 1,

        idempotencyKey: generatePaymentIdempotencyKey(),

        amount: payment.amount,
        currency: payment.currency,

        status: "CREATED",

        expiresAt: new Date(expiresAt * 1000),
      },
      tx,
    );

    return {
      payment,
      attempt,
    };
  });
}

async function getOrCreateStripeSession(payment, attempt) {
  if (attempt.stripeCheckoutSessionId) {
    return stripe.checkout.sessions.retrieve(attempt.stripeCheckoutSessionId);
  }

  if (attempt.status !== "CREATED") {
    throw paymentError(
      "PAYMENT_RECONCILIATION_REQUIRED",
      "Unable to recover the previous payment session",
    );
  }

  if (!process.env.APP_ORIGIN) {
    throw new Error("APP_ORIGIN is not configured");
  }

  const appOrigin = new URL(process.env.APP_ORIGIN).origin;
  const metadata = {
    orderId: payment.order.id,
    paymentId: payment.id,
    attemptId: attempt.id,
  };

  return stripe.checkout.sessions.create(
    {
      mode: "payment",

      allowed_payment_method_types: ["card"],

      client_reference_id: payment.order.id,

      line_items: [
        {
          price_data: {
            currency: "pkr",
            product_data: {
              name: `Order ${payment.order.orderNumber}`,
            },
            unit_amount: toStripeAmount(attempt.amount),
          },
          quantity: 1,
        },
      ],

      metadata,

      payment_intent_data: {
        metadata,
      },

      expires_at: Math.floor(attempt.expiresAt.getTime() / 1000),

      success_url: `${appOrigin}/checkout/success?orderId=${payment.order.id}`,

      cancel_url: `${appOrigin}/orders/${payment.order.id}`,
    },
    {
      idempotencyKey: attempt.idempotencyKey,
    },
  );
}
async function saveStripeSession(payment, attempt, session) {
  return runTransaction(async (tx) => {
    const lock = await orderRepository.lockForPayment(payment.order.id, tx);

    if (lock.count !== 1) {
      throw paymentError(
        "PAYMENT_LOCK_FAILED",
        "Unable to save payment session",
      );
    }

    const currentAttempt = await paymentAttemptRepository.findById(
      attempt.id,
      tx,
    );

    if (!currentAttempt) {
      throw paymentError(
        "PAYMENT_ATTEMPT_NOT_FOUND",
        "Payment attempt not found",
        404,
      );
    }

    if (
      currentAttempt.stripeCheckoutSessionId &&
      currentAttempt.stripeCheckoutSessionId !== session.id
    ) {
      throw paymentError(
        "STRIPE_SESSION_CONFLICT",
        "Unexpected Stripe session",
      );
    }

    if (
      session.metadata?.attemptId !== attempt.id ||
      session.metadata?.paymentId !== payment.id ||
      session.metadata?.orderId !== payment.order.id ||
      session.amount_total !== toStripeAmount(attempt.amount) ||
      session.currency !== STRIPE_CURRENCY
    ) {
      throw paymentError(
        "STRIPE_SESSION_MISMATCH",
        "Stripe session details do not match the order",
      );
    }

    if (["SUCCEEDED", "FAILED", "EXPIRED"].includes(currentAttempt.status)) {
      return currentAttempt;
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
    return paymentAttemptRepository.update(
      attempt.id,
      {
        stripeCheckoutSessionId: session.id,

        ...(paymentIntentId && {
          stripePaymentIntentId: paymentIntentId,
        }),

        status:
          session.status === "complete" ||
          currentAttempt.status === "PROCESSING"
            ? "PROCESSING"
            : session.status === "open"
              ? "OPEN"
              : currentAttempt.status,
      },
      tx,
    );
  });
}
export const paymentService = {
  async createCheckoutSession(userId, data) {
    const retry = await paymentRetryService.prepareRetry(userId, data.orderId);
    const account = await stripe.accounts.retrieve();

    
    
    
    if (retry.action === "ALREADY_PAID") {
      return {
        orderId: data.orderId,
        paymentId: retry.paymentId,
        status: "PAID",
        alreadyPaid: true,
        checkoutUrl: null,
      };
    }
    function paymentError(code, message, status = 409) {
      return new ApiError({
        code,
        message,
        status,
      });
    }
    if (retry.action === "DEADLINE_TOO_CLOSE") {
      throw paymentError(
        "INSUFFICIENT_PAYMENT_TIME",
        "Not enough time remains to start another payment session",
      );
    }
    const { orderId } = data;

    const { payment, attempt } = await preparePaymentAttempt(userId, orderId);

    const session = await getOrCreateStripeSession(payment, attempt);

    const savedAttempt = await saveStripeSession(payment, attempt, session);

    if (
      session.status !== "open" ||
      session.payment_status !== "unpaid" ||
      savedAttempt.status !== "OPEN" ||
      !session.url
    ) {
      throw paymentError(
        "PAYMENT_SESSION_UNAVAILABLE",
        "This payment session is no longer available",
      );
    }

    validatePaymentEligibility(
      savedAttempt.payment ??
        (await paymentRepository.findByOrderId(orderId, userId)),
    );

    return {
      orderId,
      paymentId: payment.id,
      attemptId: attempt.id,
      checkoutUrl: session.url,
      expiresAt: new Date(session.expires_at * 1000),
    };
  },
  async checkStripeAccount() {
    const account = await stripe.accounts.retrieve();

    

    return account.id;
  },
};
