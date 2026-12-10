import "server-only";

import { authConfig } from "@/config/auth.config";

import { generateOtp, hashOtp, verifyOtp } from "@/utils/auth/otp";

import { hashPassword } from "@/utils/auth/password";

import {
  createOtp,
  findLatestOtp,
  countRecentOtps,
  incrementOtpAttempts,
  markOtpUsed,
  invalidateOtps,
} from "@/repositories/otp.repository";

import {
  findVerificationUser,
  markEmailVerified,
  updateUserPassword,
} from "@/repositories/auth.repository";

import { revokeAllUserSessions } from "@/repositories/session.repository";

import { transporter } from "@/services/email.service";

import { otpTemplate } from "@/templates/otp.template";
import { resetPasswordTemplate } from "@/templates/reset-password.template";

import { ApiError } from "@/utils/api/api-error";
import { withTransaction } from "@/utils/api/transaction";

const OTP_PURPOSE = Object.freeze({
  EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
  PASSWORD_RESET: "PASSWORD_RESET",
});

function otpError(message, code, status = 400) {
  return new ApiError({
    message,
    code,
    status,
  });
}

async function lockUser(userId, tx) {
  return tx.user.update({
    where: {
      id: userId,
    },

    data: {
      updatedAt: new Date(),
    },

    select: {
      id: true,
      email: true,
      status: true,
      emailVerifiedAt: true,
    },
  });
}

async function sendPurposeOtp(user, purpose) {
  const code = generateOtp();

  const isPasswordReset = purpose === OTP_PURPOSE.PASSWORD_RESET;

  const issued = await withTransaction(async (tx) => {
    const currentUser = await lockUser(user.id, tx);

    if (currentUser.status !== "ACTIVE") {
      return false;
    }

    if (
      isPasswordReset
        ? !currentUser.emailVerifiedAt
        : currentUser.emailVerifiedAt
    ) {
      return false;
    }

    const now = Date.now();

    const latestOtp = await findLatestOtp(user.id, purpose, tx);

    if (
      latestOtp &&
      now - latestOtp.createdAt.getTime() < authConfig.otpResendCooldown * 1000
    ) {
      throw otpError(
        "Please wait before requesting another OTP",
        "OTP_COOLDOWN",
        429,
      );
    }

    const requestCount = await countRecentOtps(
      user.id,
      purpose,
      new Date(now - 60 * 60 * 1000),
      tx,
    );

    if (requestCount >= authConfig.otpMaxRequestsPerHour) {
      throw otpError("Too many OTP requests", "OTP_RATE_LIMIT", 429);
    }

    await invalidateOtps(user.id, purpose, tx);

    await createOtp(
      {
        userId: user.id,
        purpose,
        codeHash: hashOtp(code, user.id, purpose),
        expiresAt: new Date(now + authConfig.otpExpiresIn * 1000),
      },
      tx,
    );

    return true;
  });

  if (!issued) {
    return false;
  }

  await transporter.sendMail({
    to: user.email,

    subject: isPasswordReset
      ? "Product — Reset Your Password"
      : "Product — Verify Your Email",

    text: `Your verification code is ${code}.`,

    html: isPasswordReset ? resetPasswordTemplate(code) : otpTemplate(code),
  });

  return true;
}

export async function sendVerificationOtp(user) {
  return sendPurposeOtp(user, OTP_PURPOSE.EMAIL_VERIFICATION);
}

export async function sendPasswordResetOtp(user) {
  return sendPurposeOtp(user, OTP_PURPOSE.PASSWORD_RESET);
}

export async function verifyCustomerEmail(data) {
  const purpose = OTP_PURPOSE.EMAIL_VERIFICATION;

  const user = await findVerificationUser(data.email);

  if (!user) {
    throw otpError("Invalid verification request", "INVALID_VERIFICATION");
  }

  const result = await withTransaction(async (tx) => {
    const currentUser = await lockUser(user.id, tx);

    if (currentUser.status !== "ACTIVE") {
      return {
        error: "INVALID_VERIFICATION",
      };
    }

    if (currentUser.emailVerifiedAt) {
      return {
        error: "EMAIL_ALREADY_VERIFIED",
      };
    }

    const otp = await findLatestOtp(user.id, purpose, tx);

    if (!otp || otp.usedAt) {
      return {
        error: "OTP_INVALID",
      };
    }

    if (otp.expiresAt.getTime() <= Date.now()) {
      return {
        error: "OTP_EXPIRED",
      };
    }

    if (otp.attempts >= authConfig.otpMaxAttempts) {
      return {
        error: "OTP_ATTEMPTS_EXCEEDED",
      };
    }

    const isValid = verifyOtp(data.code, user.id, purpose, otp.codeHash);

    if (!isValid) {
      await incrementOtpAttempts(otp.id, tx);

      return {
        error: "OTP_INCORRECT",
      };
    }

    await markOtpUsed(otp.id, tx);

    const verifiedUser = await markEmailVerified(user.id, tx);

    return {
      user: verifiedUser,
    };
  });

  const errors = {
    INVALID_VERIFICATION: "Invalid verification request",
    EMAIL_ALREADY_VERIFIED: "Email is already verified",
    OTP_INVALID: "Invalid or used OTP",
    OTP_EXPIRED: "OTP has expired",
    OTP_ATTEMPTS_EXCEEDED: "Maximum OTP attempts exceeded",
    OTP_INCORRECT: "Incorrect verification code",
  };

  if (result.error) {
    throw otpError(
      errors[result.error],
      result.error,
      result.error === "OTP_ATTEMPTS_EXCEEDED" ? 429 : 400,
    );
  }

  return result.user;
}

export async function resendVerificationOtp(data) {
  const user = await findVerificationUser(data.email);

  if (!user || user.status !== "ACTIVE" || user.emailVerifiedAt) {
    return;
  }

  await sendVerificationOtp(user);
}

export async function forgotPassword(data) {
  const user = await findVerificationUser(data.email);

  if (!user || user.status !== "ACTIVE" || !user.emailVerifiedAt) {
    return;
  }

  try {
    await sendPasswordResetOtp(user);
  } catch (error) {
    console.error("Password recovery OTP failed", {
      name: error.name,
      code: error.code,
    });
  }
}

export async function resetPassword(data) {
  const purpose = OTP_PURPOSE.PASSWORD_RESET;

  const user = await findVerificationUser(data.email);

  if (!user || user.status !== "ACTIVE" || !user.emailVerifiedAt) {
    throw otpError("Invalid password reset request", "INVALID_RESET_REQUEST");
  }

  const passwordHash = await hashPassword(data.newPassword);

  const result = await withTransaction(async (tx) => {
    const currentUser = await lockUser(user.id, tx);

    if (currentUser.status !== "ACTIVE" || !currentUser.emailVerifiedAt) {
      return {
        error: "INVALID_RESET_REQUEST",
      };
    }

    const otp = await findLatestOtp(user.id, purpose, tx);

    if (!otp || otp.usedAt) {
      return {
        error: "OTP_INVALID",
      };
    }

    if (otp.expiresAt.getTime() <= Date.now()) {
      return {
        error: "OTP_EXPIRED",
      };
    }

    if (otp.attempts >= authConfig.otpMaxAttempts) {
      return {
        error: "OTP_ATTEMPTS_EXCEEDED",
      };
    }

    const isValid = verifyOtp(data.code, user.id, purpose, otp.codeHash);

    if (!isValid) {
      await incrementOtpAttempts(otp.id, tx);

      return {
        error: "OTP_INCORRECT",
      };
    }

    await invalidateOtps(user.id, purpose, tx);

    await updateUserPassword(user.id, passwordHash, tx);

    await revokeAllUserSessions(user.id, tx);

    return {
      success: true,
    };
  });

  const errors = {
    INVALID_RESET_REQUEST: "Invalid password reset request",
    OTP_INVALID: "Invalid or used OTP",
    OTP_EXPIRED: "OTP has expired",
    OTP_ATTEMPTS_EXCEEDED: "Maximum OTP attempts exceeded",
    OTP_INCORRECT: "Incorrect verification code",
  };

  if (result.error) {
    throw otpError(
      errors[result.error],
      result.error,
      result.error === "OTP_ATTEMPTS_EXCEEDED" ? 429 : 400,
    );
  }
}
