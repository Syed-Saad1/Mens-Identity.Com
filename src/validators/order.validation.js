import { z } from "zod";

export const orderIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid order ID");

export const orderQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    status: z
      .enum([
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED",
        "RETURNED",
      ])
      .optional(),
  })
  .strict();
