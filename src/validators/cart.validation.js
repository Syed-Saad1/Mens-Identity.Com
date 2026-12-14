import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ObjectId");

const quantitySchema = z
  .number()
  .int("Quantity must be an integer")
  .min(1, "Quantity must be at least 1")
  .max(100, "Quantity cannot exceed 100");

export const addToCartSchema = z
  .object({
    variantId: objectIdSchema,
    quantity: quantitySchema.default(1),
  })
  .strict();

export const updateCartItemSchema = z
  .object({
    quantity: quantitySchema,
  })
  .strict();

export const mergeCartSchema = z
  .object({
    items: z
      .array(addToCartSchema)
      .min(1, "Cart must contain at least one item")
      .max(100, "Cart cannot contain more than 100 items"),
  })
  .strict();

export const cartItemIdSchema = objectIdSchema;
