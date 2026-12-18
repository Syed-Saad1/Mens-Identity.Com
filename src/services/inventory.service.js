import "server-only";

import { variantRepository } from "@/repositories/variant.repository";
import { ApiError } from "@/utils/api/api-error";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

function validateInventoryQuantity(quantity) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_CART_ITEM_QUANTITY
  ) {
    throw new ApiError({
      status: 409,
      code: "INVALID_INVENTORY_QUANTITY",
      message: "Invalid inventory quantity",
    });
  }
}

function validateInventoryItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError({
      status: 400,
      code: "INVALID_INVENTORY_ITEMS",
      message: "Inventory items are required",
    });
  }

  const variantIds = new Set();

  for (const item of items) {
    validateInventoryQuantity(item.quantity);

    if (variantIds.has(item.variantId)) {
      throw new ApiError({
        status: 409,
        code: "DUPLICATE_INVENTORY_VARIANT",
        message: "Duplicate inventory variant detected",
      });
    }

    variantIds.add(item.variantId);
  }
}

function requireTransaction(tx) {
  if (!tx) {
    throw new ApiError({
      status: 500,
      code: "INVENTORY_TRANSACTION_REQUIRED",
      message: "Inventory operation requires a transaction",
    });
  }
}

export const inventoryService = {
  async deductInventory(items, tx) {
    requireTransaction(tx);

    validateInventoryItems(items);

    for (const item of items) {
      const result = await variantRepository.deductStock(item, tx);

      if (result.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "INVENTORY_CONFLICT",
          message: `Stock or pricing changed for ${item.productName}. Please review your cart.`,
        });
      }
    }
  },

  async restoreInventory(items, tx) {
    requireTransaction(tx);

    validateInventoryItems(items);

    for (const item of items) {
      const result = await variantRepository.restoreStock(
        item.variantId,
        item.quantity,
        tx,
      );

      if (result.count !== 1) {
        throw new ApiError({
          status: 409,
          code: "INVENTORY_RESTORATION_FAILED",
          message: `Unable to restore inventory for ${item.productName}`,
        });
      }
    }
  },
};
