import { z } from "zod";

export const paymentIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid payment ID");

export const createCheckoutSessionSchema = z
  .object({
    orderId: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid order ID"),
  })
  .strict();

export const paymentQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    method: z.enum(["COD", "BANK_TRANSFER", "STRIPE"]).optional(),

    status: z
      .enum([
        "PENDING",
        "UNDER_REVIEW",
        "PAID",
        "FAILED",
        "CANCELLED",
        "REFUNDED",
      ])
      .optional(),
  })
  .strict();
