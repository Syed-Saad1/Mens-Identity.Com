import "server-only";

import { randomBytes } from "node:crypto";

export function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  const random = randomBytes(4).toString("hex").toUpperCase();

  return `ORD-${date}-${random}`;
}
