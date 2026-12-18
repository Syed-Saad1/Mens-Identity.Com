import "server-only";

import { randomUUID } from "node:crypto";

import {
  STRIPE_MINOR_UNIT_MULTIPLIER,
  STRIPE_SESSION_EXPIRY_MINUTES,
  ORDER_PAYMENT_EXPIRY_MINUTES,
} from "@/constants/payment.constants";

export function toStripeAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid payment amount");
  }

  const stripeAmount = amount * STRIPE_MINOR_UNIT_MULTIPLIER;

  if (!Number.isSafeInteger(stripeAmount)) {
    throw new Error("Payment amount exceeds supported range");
  }

  return stripeAmount;
}

export function fromStripeAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error("Invalid Stripe amount");
  }

  return amount / STRIPE_MINOR_UNIT_MULTIPLIER;
}

export function generatePaymentIdempotencyKey() {
  return `stripe-checkout-${randomUUID()}`;
}

export function getStripeSessionExpiry() {
  return Math.floor(Date.now() / 1000) + STRIPE_SESSION_EXPIRY_MINUTES * 60;
}

export function getOrderPaymentExpiry() {
  return new Date(Date.now() + ORDER_PAYMENT_EXPIRY_MINUTES * 60 * 1000);
}
