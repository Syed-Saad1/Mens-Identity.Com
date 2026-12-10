import { registerSchema, loginSchema } from "@/validators/auth.validator";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/validators/auth.validator";

export const forgotPasswordFormSchema = forgotPasswordSchema;

export const resetPasswordFormSchema = resetPasswordSchema
  .extend({
    confirmPassword: resetPasswordSchema.shape.newPassword,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export const registerFormSchema = registerSchema
  .extend({
    confirmPassword: registerSchema.shape.password,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginFormSchema = loginSchema;
export { verifyEmailSchema as verifyEmailFormSchema } from "@/validators/auth.validator";
