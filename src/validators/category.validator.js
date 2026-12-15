import { z } from "zod";
import { createProductSchema } from "./product.validation";

export const categoryIdSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid category ID"),
});

export const createCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must contain at least 2 characters")
      .max(100, "Category name cannot exceed 100 characters"),

    description: z.string().trim().max(500).optional(),

    image: z.string().url("Invalid category image URL").optional(),

    isActive: z.boolean().default(true),
  })
  .strict();
export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),

    description: z.string().trim().max(500).nullable().optional(),

    image: z.string().url().nullable().optional(),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
export const categoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z.enum(["all", "active", "inactive"]).default("all"),
});
const categoryImageSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        url.origin === "https://res.cloudinary.com" &&
        !url.username &&
        !url.password &&
        url.pathname.startsWith(
          `/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`,
        )
      );
    } catch {
      return false;
    }
  }, "Invalid Cloudinary image URL");
export const updateProductSchema = createProductSchema
  .omit({ variants: true })
  .partial();

export const updateVariantSchema = z
  .object({
    sku: z.string().trim().min(1).max(100),
    name: z.string().trim().min(1).max(100),
    color: z.string().trim().min(1).max(50).nullable(),
    size: z.string().trim().min(1).max(50).nullable(),
    image: z.string().url().nullable(),
    price: z.number().int().positive(),
    discountPrice: z.number().int().positive().nullable(),
    stock: z.number().int().nonnegative(),
    isActive: z.boolean(),
    expectedStockVersion: z.number().int().min(0).max(2147483647).optional(),
  })
  .partial()
  .strict();

export const updateProductStatusSchema = z
  .object({
    status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  })
  .strict();

export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(150).optional(),

  categoryId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/)
    .optional(),

  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
});
