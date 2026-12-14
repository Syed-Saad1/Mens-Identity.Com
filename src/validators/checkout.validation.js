import { z } from "zod";

import { addressIdSchema } from "./address.validation";

export const paymentMethodSchema = z.enum(["COD", "BANK_TRANSFER"]);

export const idempotencyKeySchema = z.string().uuid("Invalid idempotency key");

export const checkoutPreviewSchema = z
  .object({
    addressId: addressIdSchema,
    paymentMethod: paymentMethodSchema,
  })
  .strict();
export const checkoutFingerprintSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/, "Invalid checkout fingerprint");
export const placeOrderSchema = checkoutPreviewSchema
  .extend({
    idempotencyKey: idempotencyKeySchema,

    expectedTotal: z.number().int().positive(),

    checkoutFingerprint: checkoutFingerprintSchema,

    customerNote: z.string().trim().max(500).optional(),
  })
  .strict();
