import "server-only";

import { STRIPE_SESSION_EXPIRY_MINUTES } from "@/constants/payment.constants";

export function hasEnoughPaymentTime(paymentExpiresAt) {
  if (!paymentExpiresAt) {
    return false;
  }

  const requiredTime = (STRIPE_SESSION_EXPIRY_MINUTES * 60 + 120) * 1000;

  const remainingTime = new Date(paymentExpiresAt).getTime() - Date.now();

  return remainingTime >= requiredTime;
}
