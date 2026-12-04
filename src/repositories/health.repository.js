import "server-only";
import { prisma } from "@/lib/prisma";

export async function checkDatabaseConnection() {
  return prisma.$runCommandRaw({
    ping: 1,
  });
}
