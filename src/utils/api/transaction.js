import "server-only";
import { prisma } from "@/lib/prisma";

export async function withTransaction(callback) {
  const maxRetries = 3;

  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(callback);
    } catch (error) {
      if (error.code !== "P2034" || attempt >= maxRetries) {
        throw error;
      }
    }
  }
}
