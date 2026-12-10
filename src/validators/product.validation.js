import { z } from "zod";

export const createVariantSchema = z
  .object({
    sku: z.string().trim().min(1).max(100),

    name: z.string().trim().min(1).max(100),

    color: z.string().trim().min(1).max(50).optional(),

    size: z.string().trim().min(1).max(50).optional(),

    image: z.string().url().optional(),

    price: z.number().int().positive(),

    discountPrice: z.number().int().positive().nullable().optional(),

    stock: z.number().int().nonnegative().default(0),

    isActive: z.boolean().default(true),
  })
  .strict()
  .refine(
    (data) => data.discountPrice == null || data.discountPrice < data.price,
    {
      message: "Discount price must be lower than original price",
      path: ["discountPrice"],
    },
  );
export const createProductSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    description: z.string().trim().min(1).max(5000),

    brand: z.string().trim().min(1).max(100).optional(),

    categoryId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
      message: "Invalid category ID",
    }),

    images: z.array(z.string().url()).max(10).default([]),

    isFeatured: z.boolean().default(false),

    variants: z.array(createVariantSchema).default([]),
  })
  .strict();
export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    description: z.string().trim().min(1).max(5000),

    brand: z.string().trim().min(1).max(100).nullable(),

    categoryId: z.string().regex(/^[a-fA-F0-9]{24}$/),

    images: z.array(z.string().url()).max(10),

    isFeatured: z.boolean(),
  })
  .partial()
  .strict();
