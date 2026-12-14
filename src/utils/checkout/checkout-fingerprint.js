import "server-only";

import { createHash } from "node:crypto";

export function generateCheckoutFingerprint({
  userId,
  cartId,
  addressId,
  deliveryAddress,
  paymentMethod,
  items,
  pricing,
}) {
  const normalizedItems = items
    ?.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountPerUnit: item.discountPerUnit,
    }))
    .sort((a, b) => a.variantId.localeCompare(b.variantId));

  const payload = {
    userId,
    cartId,
    addressId,
    deliveryAddress,
    paymentMethod,
    items: normalizedItems,
    pricing,
  };

  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}
