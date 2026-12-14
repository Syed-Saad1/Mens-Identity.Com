import { z } from "zod";

export const addressIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid address ID");

const addressFields = z.object({
  fullName: z.string().trim().min(2).max(100),

  phone: z
    .string()
    .trim()
    .regex(/^(?:\+92|0)3\d{9}$/, "Invalid Pakistani mobile number"),

  addressLine: z.string().trim().min(5).max(300),

  city: z.string().trim().min(2).max(100),

  province: z.string().trim().min(2).max(100),

  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Invalid postal code")
    .optional(),

  country: z.literal("Pakistan"),

  landmark: z.string().trim().max(200).optional(),

  isDefault: z.boolean(),
});

export const createAddressSchema = addressFields
  .extend({
    country: z.literal("Pakistan").default("Pakistan"),
    isDefault: z.boolean().default(false),
  })
  .strict();

export const updateAddressSchema = addressFields
  .omit({ isDefault: true })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
