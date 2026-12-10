import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(100),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Invalid email address")
      .max(254),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        "Password cannot exceed 72 bytes",
      ),
  })
  .strict();
export const verifyEmailSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),

    code: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
  })
  .strict();

export const resendOtpSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
  })
  .strict();
export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Invalid email address")
      .max(254),

    password: z
      .string()
      .min(1, "Password is required")
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        "Password cannot exceed 72 bytes",
      ),
  })
  .strict();
export const forgotPasswordSchema = resendOtpSchema;

export const resetPasswordSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),

    code: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),

    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        "Password cannot exceed 72 bytes",
      ),
  })
  .strict();
