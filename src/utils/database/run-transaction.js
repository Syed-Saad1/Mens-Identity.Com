import "server-only";

import { prisma } from "@/lib/prisma";
import { ApiError } from "@/utils/api/api-error";

const MAX_TRANSACTION_ATTEMPTS = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runTransaction(
  callback,
  { retryUniqueConflict = false } = {},
) {
  for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          return callback(tx);
        },
        {
          maxWait: 5000,
          timeout: 15000,
        },
      );
    } catch (error) {
      const isWriteConflict = error?.code === "P2034";

      const isUniqueConflict = retryUniqueConflict && error?.code === "P2002";

      const isRetryable = isWriteConflict || isUniqueConflict;

      if (!isRetryable) {
        throw error;
      }

      if (attempt === MAX_TRANSACTION_ATTEMPTS) {
        throw new ApiError({
          status: 409,
          code: "TRANSACTION_CONFLICT",
          message:
            "The operation conflicted with another request. Please try again.",
        });
      }

      const delay = attempt * 100 + Math.floor(Math.random() * 50);

      await sleep(delay);
    }
  }
}
