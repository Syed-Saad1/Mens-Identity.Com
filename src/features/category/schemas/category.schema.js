import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),

  description: z.string().trim().max(500).optional(),

  image: z.string().url().nullable().optional(),

  isActive: z.boolean(),
});
