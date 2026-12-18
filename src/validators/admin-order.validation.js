import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);

const paymentMethodSchema = z.enum(["COD", "STRIPE", "BANK_TRANSFER"]);

const paymentStatusSchema = z.enum([
  "PENDING",
  "UNDER_REVIEW",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
]);

const noteSchema = z.string().trim().max(500).optional();

const courierNameSchema = z.string().trim().min(2).max(100);

const trackingNumberSchema = z.string().trim().min(3).max(100);

export const adminOrderIdSchema = objectIdSchema;

export const adminOrderQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    search: z.string().trim().min(1).max(100).optional(),

    status: orderStatusSchema.optional(),

    paymentMethod: paymentMethodSchema.optional(),

    paymentStatus: paymentStatusSchema.optional(),

    customerId: objectIdSchema.optional(),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export const updateOrderStatusSchema = z
  .object({
    status: z.enum([
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
    ]),

    courierName: courierNameSchema.optional(),

    trackingNumber: trackingNumberSchema.optional(),

    note: noteSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.status === "SHIPPED") {
      if (!data.courierName) {
        ctx.addIssue({
          code: "custom",
          path: ["courierName"],
          message: "Courier name is required for shipment",
        });
      }

      if (!data.trackingNumber) {
        ctx.addIssue({
          code: "custom",
          path: ["trackingNumber"],
          message: "Tracking number is required for shipment",
        });
      }
    } else {
      if (data.courierName !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["courierName"],
          message: "Courier name is only accepted when shipping",
        });
      }

      if (data.trackingNumber !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["trackingNumber"],
          message: "Tracking number is only accepted when shipping",
        });
      }
    }
  });

export const updateOrderTrackingSchema = z
  .object({
    courierName: courierNameSchema,

    trackingNumber: trackingNumberSchema,

    reason: z.string().trim().min(5).max(500),
  })
  .strict();

export const cancelOrderSchema = z
  .object({
    reason: z.string().trim().min(5).max(500),
  })
  .strict();

export const collectCodPaymentSchema = z
  .object({
    collectedAmount: z.number().int().positive().max(2147483647),

    transactionRef: z.string().trim().min(1).max(150).optional(),

    note: noteSchema,
  })
  .strict();
