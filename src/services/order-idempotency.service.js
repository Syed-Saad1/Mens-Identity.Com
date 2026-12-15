import "server-only";

import { prisma } from "@/lib/prisma";

import { checkoutRepository } from "@/repositories/checkout.repository";

import { ApiError } from "@/utils/api/api-error";

import { generateOrderRequestFingerprint } from "@/utils/checkout/order-request-fingerprint";

export const orderIdempotencyService = {
  generateFingerprint(userId, data) {
    return generateOrderRequestFingerprint(userId, data);
  },

  async findExistingOrder(userId, data, db = prisma) {
    const existingOrder = await checkoutRepository.findOrderByIdempotencyKey(
      userId,
      data.idempotencyKey,
      db,
    );

    if (!existingOrder) {
      return null;
    }

    const requestFingerprint = generateOrderRequestFingerprint(userId, data);

    if (existingOrder.requestFingerprint !== requestFingerprint) {
      throw new ApiError({
        status: 409,
        code: "IDEMPOTENCY_KEY_CONFLICT",
        message:
          "This idempotency key has already been used for a different or unverifiable order request",
      });
    }

    return existingOrder;
  },
};
