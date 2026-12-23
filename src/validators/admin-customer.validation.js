import { z } from "zod";
export const adminCustomerIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid customer ID");
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
export const adminCustomerQuerySchema = paginationSchema
  .extend({
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]).optional(),
  })
  .strict();
export const adminCustomerOrdersQuerySchema = paginationSchema
  .extend({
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
export const updateCustomerStatusSchema = z
  .object({
    status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]),

    expectedStatus: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]),

    reason: z
      .string()
      .trim()
      .min(5, "Reason must contain at least 5 characters")
      .max(500),
  })
  .strict();
