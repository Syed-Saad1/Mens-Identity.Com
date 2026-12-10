import "server-only";
import { requireAuth } from "@/utils/auth/require-auth";
import { getSessionCookie, clearSessionCookie } from "@/utils/auth/cookie";
import { destroySession } from "@/services/session.service";
import {
  registerSchema,
  resendOtpSchema,
  verifyEmailSchema,
} from "@/validators/auth.validator";
import { loginSchema } from "@/validators/auth.validator";
import { loginCustomer } from "@/services/auth.service";
import { setSessionCookie } from "@/utils/auth/cookie";
import { registerCustomer } from "@/services/auth.service";
import { validateBody } from "@/utils/api/validate-request";
import { ApiResponse } from "@/utils/api/api-response";
import { HTTP_STATUS } from "@/constants/http-status";
import { verifyCustomerEmail } from "@/services/otp.service";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/validators/auth.validator";
import { enforceAccountRateLimit } from "@/utils/security/rate-limit";
export async function registerController(request) {
  const validatedData = await validateBody(request, registerSchema);

  const result = await registerCustomer(validatedData);

  return ApiResponse.success({
    message: result.otpSent
      ? "Registration successful. Check your email."
      : "Registration successful. Please request another OTP.",
    data: result,
    status: HTTP_STATUS.CREATED,
  });
}
export async function verifyEmailController(request) {
  const data = await validateBody(request, verifyEmailSchema);

  const user = await verifyCustomerEmail(data);

  return ApiResponse.success({
    message: "Email verified successfully",
    data: user,
    status: HTTP_STATUS.OK,
  });
}
export async function resendOtpController(request) {
  const data = await validateBody(request, resendOtpSchema);

  const blocked = await enforceAccountRateLimit(data.email, "resendAccount");

  if (blocked) return blocked;
  return ApiResponse.success({
    message: "If your account requires verification, a new OTP will be sent.",
    status: HTTP_STATUS.OK,
  });
}
export async function loginController(request) {
  const data = await validateBody(request, loginSchema);
  const blocked = await enforceAccountRateLimit(
    data.email,
    "verificationAccount",
  );

  if (blocked) return blocked;
  const metadata = {
    userAgent: request.headers.get("user-agent")?.slice(0, 512),
  };

  const result = await loginCustomer(data, metadata);

  const response = ApiResponse.success({
    message: "Login successful",
    data: result.user,
    status: HTTP_STATUS.OK,
  });

  response.headers.set("Cache-Control", "no-store");

  return setSessionCookie(
    response,
    result.session.token,
    result.session.expiresAt,
  );
}
export async function meController(request) {
  const { user } = await requireAuth(request);

  const response = ApiResponse.success({
    message: "Authenticated user retrieved successfully",
    data: user,
    status: HTTP_STATUS.OK,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}
export async function logoutController(request) {
  const token = getSessionCookie(request);

  await destroySession(token);

  const response = ApiResponse.success({
    message: "Logout successful",
    data: null,
    status: HTTP_STATUS.OK,
  });

  response.headers.set("Cache-Control", "no-store");

  return clearSessionCookie(response);
}
export async function forgotPasswordController(request) {
  const data = await validateBody(request, forgotPasswordSchema);
  const blocked = await enforceAccountRateLimit(data.email, "recoveryAccount");

  if (blocked) return blocked;
  return ApiResponse.success({
    message:
      "If an eligible account exists, a password reset code will be sent.",
    data: null,
    status: HTTP_STATUS.OK,
  });
}

export async function resetPasswordController(request) {
  const data = await validateBody(request, resetPasswordSchema);

  const blocked = await enforceAccountRateLimit(data.email, "resetAccount");

  if (blocked) return blocked;
  const response = ApiResponse.success({
    message: "Password reset successfully. Please log in.",
    data: null,
    status: HTTP_STATUS.OK,
  });

  response.headers.set("Cache-Control", "no-store");

  return clearSessionCookie(response);
}
