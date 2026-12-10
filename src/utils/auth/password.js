import "server-only";
import bcrypt from "bcryptjs";
import { authConfig } from "@/config/auth.config";

export async function hashPassword(password) {
  return bcrypt.hash(password, authConfig.saltRounds);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}
