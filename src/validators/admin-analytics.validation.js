import { z } from "zod";

export const dashboardQuerySchema = z
  .object({
    days: z.coerce
      .number()
      .int()
      .refine(
        (value) => [7, 14, 30].includes(value),
        "Days must be 7, 14 or 30",
      )
      .default(7),
  })
  .strict();

export const salesAnalyticsQuerySchema = z
  .object({
    month: z
      .string()
      .regex(/^20\d{2}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM format")
      .optional(),
  })
  .strict();
