import "server-only";

import { createHash } from "node:crypto";

export function generateOrderRequestFingerprint(userId, data) {
  const payload = {
    userId,
    addressId: data.addressId,
    paymentMethod: data.paymentMethod,
    expectedTotal: data.expectedTotal,
    checkoutFingerprint: data.checkoutFingerprint,
    customerNote: data.customerNote?.trim() || null,
  };

  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}
