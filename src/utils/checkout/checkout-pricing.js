import "server-only";

import { SHIPPING_CHARGE } from "@/constants/cart.constants";
import { ApiError } from "@/utils/api/api-error";

export function calculateCheckoutPricing(items) {
  const subtotal = items?.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  const discountAmount = items?.reduce(
    (sum, item) => sum + item.discountPerUnit * item.quantity,
    0,
  );

  const shippingAmount = SHIPPING_CHARGE;

  const totalAmount = subtotal - discountAmount + shippingAmount;

  const amounts = [subtotal, discountAmount, shippingAmount, totalAmount];

  const isValid = amounts.every(
    (amount) =>
      Number.isSafeInteger(amount) && amount >= 0 && amount <= 2147483647,
  );

  if (!isValid || totalAmount <= 0) {
    throw new ApiError({
      status: 409,
      code: "INVALID_CHECKOUT_PRICE",
      message: "Unable to calculate a valid checkout price",
    });
  }

  return {
    subtotal,
    discountAmount,
    shippingAmount,
    totalAmount,
    currency: "PKR",
  };
}
