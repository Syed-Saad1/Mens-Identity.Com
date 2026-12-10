import "server-only";
import { Prisma } from "@prisma/client";
import { withTransaction } from "@/utils/api/transaction";
import {
  findUserByEmail,
  createCustomer,
} from "@/repositories/auth.repository";
import { findLoginUser } from "@/repositories/auth.repository";
import { verifyPassword } from "@/utils/auth/password";
import { issueSession } from "@/services/session.service";
import { hashPassword } from "@/utils/auth/password";
import { ApiError } from "@/utils/api/api-error";
import { HTTP_STATUS } from "@/constants/http-status";
import { sendVerificationOtp } from "@/services/otp.service";

function emailAlreadyExists() {
  return new ApiError({
    message: "Email is already registered",
    code: "EMAIL_ALREADY_EXISTS",
    status: HTTP_STATUS.CONFLICT,
  });
}

export async function registerCustomer(data) {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw emailAlreadyExists();
  }

  const passwordHash = await hashPassword(data.password);

  let user;

  try {
    user = await createCustomer({
      name: data.name,
      email: data.email,
      passwordHash,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw emailAlreadyExists();
    }

    throw error;
  }

  let otpSent = false;

  try {
    otpSent = await sendVerificationOtp(user);
  } catch (error) {
    console.error("Verification OTP failed", {
      name: error.name,
      code: error.code,
    });
  }

  return {
    user,
    otpSent,
  };
}
export async function loginCustomer(data, metadata = {}) {
  const user = await findLoginUser(data.email);

  if (!user) {
    throw new ApiError({
      message: "Invalid email or password.",
      code: "INVALID_CREDENTIALS",
      status: 401,
    });
  }

  const passwordHash =
    user?.passwordHash || process.env.AUTH_DUMMY_PASSWORD_HASH;

  if (!passwordHash) {
    throw new Error("Missing authentication dummy hash");
  }

  const isPasswordValid = await verifyPassword(
    data.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new ApiError({
      message: "Invalid email or password.",
      code: "INVALID_CREDENTIALS",
      status: 401,
    });
  }
  if (!user || !isPasswordValid) {
    throw new ApiError({
      message: "Invalid email or password.",
      code: "INVALID_CREDENTIALS",
      status: 401,
    });
  }

  return withTransaction(async (tx) => {
    const currentUser = await tx.user.update({
      where: {
        id: user.id,
      },

      data: {
        updatedAt: new Date(),
      },

      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
      },
    });

    if (currentUser.passwordHash !== user.passwordHash) {
      throw new ApiError({
        message: "Invalid email or password.",
        code: "INVALID_CREDENTIALS",
        status: 401,
      });
    }

    if (currentUser.status !== "ACTIVE") {
      throw new ApiError({
        message: "Your account is not active.",
        code: "ACCOUNT_INACTIVE",
        status: 403,
      });
    }

    if (!currentUser.emailVerifiedAt) {
      throw new ApiError({
        message: "Please verify your email.",
        code: "EMAIL_NOT_VERIFIED",
        status: 403,
      });
    }

    const session = await issueSession(currentUser.id, metadata, tx);

    const { passwordHash, ...safeUser } = currentUser;

    return {
      user: safeUser,
      session,
    };
  });
}
