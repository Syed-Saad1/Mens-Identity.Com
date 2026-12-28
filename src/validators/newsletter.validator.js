import { z } from "zod";

export const newsletterSubscribeSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Invalid email address").max(254),
  })
  .strict();

export const newsletterConfirmSchema = z
  .object({
    token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid confirmation link"),
  })
  .strict();
