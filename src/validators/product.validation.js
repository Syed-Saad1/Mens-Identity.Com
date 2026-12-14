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
const publicBooleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const publicPriceSchema = z.coerce
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);

export const publicProductQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(12),

    search: z.string().trim().max(100).optional(),

    category: z.string().trim().min(1).max(100).optional(),

    categories: z
      .string()
      .max(2000)
      .transform((value) => [
        ...new Set(
          value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        ),
      ])
      .pipe(z.array(z.string().min(1).max(100)).min(1).max(20))
      .optional(),

    minPrice: publicPriceSchema.optional(),

    maxPrice: publicPriceSchema.optional(),

    inStock: publicBooleanSchema.optional(),

    discounted: publicBooleanSchema.optional(),

    featured: publicBooleanSchema.optional(),

    sort: z
      .enum(["featured", "price-asc", "price-desc", "discount", "newest"])
      .default("featured"),
  })
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "Maximum price must be greater than or equal to minimum price",
      });
    }

    if (data.category && data.categories) {
      ctx.addIssue({
        code: "custom",
        path: ["categories"],
        message: "Use category or categories, not both",
      });
    }
  });
