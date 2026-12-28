import { z } from "zod";

export const reviewSlugSchema = z.string().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const reviewInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Write at least 10 characters.").max(2000),
}).strict();
export const reviewPageSchema = z.coerce.number().int().min(1).max(10000).default(1);
export const reviewStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]).default("PENDING");
export const reviewModerationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  currentStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  updatedAt: z.iso.datetime(),
}).strict();
