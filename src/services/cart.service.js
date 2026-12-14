import "server-only";
import { cartRepository } from "@/repositories/cart.repository";
import { variantRepository } from "@/repositories/variant.repository";
import { ApiError } from "@/utils/api/api-error";
import { withTransaction } from "@/utils/api/transaction";
import {
  SHIPPING_CHARGE,
  MAX_CART_ITEM_QUANTITY,
  MAX_CART_ITEMS,
} from "@/constants/cart.constants";
import { runTransaction } from "@/utils/database/run-transaction";
import { lockCustomerCheckout } from "@/utils/database/customer-lock";

function cartError(message, code, status = 400) {
  return new ApiError({
    message,
    code,
    status,
  });
}

function getUnavailableReason(variant, quantity) {
  if (!variant) {
    return "Product variant not found";
  }

  const product = variant.product;

  if (!product || product.deletedAt != null || product.status !== "ACTIVE") {
    return "Product is unavailable";
  }

  if (!product.category?.isActive) {
    return "Product category is inactive";
  }

  if (!variant.isActive) {
    return "Product variant is inactive";
  }

  if (
    !Number.isInteger(variant.price) ||
    variant.price <= 0 ||
    (variant.discountPrice != null &&
      (!Number.isInteger(variant.discountPrice) ||
        variant.discountPrice <= 0 ||
        variant.discountPrice >= variant.price))
  ) {
    return "Product pricing is invalid";
  }

  if (quantity > variant.stock) {
    return "Insufficient stock";
  }

  return null;
}

function validatePurchasableVariant(variant, quantity) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_CART_ITEM_QUANTITY
  ) {
    throw cartError(
      `Quantity must be between 1 and ${MAX_CART_ITEM_QUANTITY}`,
      "INVALID_CART_QUANTITY",
    );
  }

  if (!variant) {
    throw cartError("Product variant not found", "VARIANT_NOT_FOUND", 404);
  }

  const reason = getUnavailableReason(variant, quantity);

  if (reason) {
    throw cartError(
      reason,
      reason === "Insufficient stock"
        ? "INSUFFICIENT_STOCK"
        : "VARIANT_UNAVAILABLE",
      409,
    );
  }
}

function formatCart(cart) {
  const items = (cart?.items ?? []).map((item) => {
    const variant = item.variant;
    const product = variant?.product;

    const reason = getUnavailableReason(variant, item.quantity);

    const isAvailable = reason === null;

    const unitPrice = variant?.discountPrice ?? variant?.price ?? 0;

    return {
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,

      product: {
        id: product?.id ?? null,
        name: product?.name ?? null,
        slug: product?.slug ?? null,
        image: variant?.image || product?.images?.[0] || null,
      },

      variant: {
        name: variant?.name ?? null,
        sku: variant?.sku ?? null,
        color: variant?.color ?? null,
        size: variant?.size ?? null,
        price: variant?.price ?? null,
        discountPrice: variant?.discountPrice ?? null,
        stock: variant?.stock ?? 0,
      },

      unitPrice: isAvailable ? unitPrice : null,

      totalPrice: isAvailable ? unitPrice * item.quantity : 0,

      isAvailable,
      unavailableReason: reason,
    };
  });

  const availableItems = items.filter((item) => item.isAvailable);

  const subtotal = availableItems.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const shippingCharge = availableItems.length > 0 ? SHIPPING_CHARGE : 0;

  const hasUnavailableItems = items.some((item) => !item.isAvailable);

  return {
    id: cart?.id ?? null,

    items,

    summary: {
      currency: "PKR",
      totalItems: items.length,
      totalQuantity,
      subtotal,
      shippingCharge,
      total: subtotal + shippingCharge,
      hasUnavailableItems,

      canCheckout: items.length > 0 && !hasUnavailableItems,
    },
  };
}
async function runCartTransaction(userId, callback) {
  return runTransaction(
    async (tx) => {
      await lockCustomerCheckout(userId, tx);

      return callback(tx);
    },
    {
      retryUniqueConflict: true,
    },
  );
}

async function addItemToCart(cart, data, tx) {
  const { variantId, quantity } = data;

  const variant = await variantRepository.findForCart(variantId, tx);

  const existingItem = await cartRepository.findItem(cart.id, variantId, tx);

  const finalQuantity = (existingItem?.quantity ?? 0) + quantity;

  validatePurchasableVariant(variant, finalQuantity);

  if (existingItem) {
    return cartRepository.updateItem(
      cart.id,
      existingItem.id,
      finalQuantity,
      tx,
    );
  }

  if (cart.items.length >= MAX_CART_ITEMS) {
    throw cartError("Cart item limit reached", "CART_ITEM_LIMIT", 409);
  }

  const item = await cartRepository.createItem(
    {
      cartId: cart.id,
      variantId,
      quantity,
    },
    tx,
  );

  cart.items.push(item);

  return item;
}

export const cartService = {
  async getCart(userId) {
    const cart = await cartRepository.findByUserId(userId);

    return formatCart(cart);
  },

  async addItem(userId, data) {
    return runCartTransaction(userId, async (tx) => {
      const cart = await cartRepository.findOrCreate(userId, tx);

      await addItemToCart(cart, data, tx);

      const updatedCart = await cartRepository.findByUserId(userId, tx);

      return formatCart(updatedCart);
    });
  },

  async updateItem(userId, itemId, quantity) {
    return runCartTransaction(userId, async (tx) => {
      const cart = await cartRepository.findByUserId(userId, tx);

      if (!cart) {
        throw cartError("Cart not found", "CART_NOT_FOUND", 404);
      }

      const item = await cartRepository.findItemById(cart.id, itemId, tx);

      if (!item) {
        throw cartError("Cart item not found", "CART_ITEM_NOT_FOUND", 404);
      }

      validatePurchasableVariant(item.variant, quantity);

      await cartRepository.updateItem(cart.id, itemId, quantity, tx);

      const updatedCart = await cartRepository.findByUserId(userId, tx);

      return formatCart(updatedCart);
    });
  },

  async removeItem(userId, itemId) {
    return runCartTransaction(userId, async (tx) => {
      const cart = await cartRepository.findByUserId(userId, tx);

      if (!cart) {
        throw cartError("Cart not found", "CART_NOT_FOUND", 404);
      }

      const item = await cartRepository.findItemById(cart.id, itemId, tx);

      if (!item) {
        throw cartError("Cart item not found", "CART_ITEM_NOT_FOUND", 404);
      }

      await cartRepository.removeItem(cart.id, itemId, tx);

      const updatedCart = await cartRepository.findByUserId(userId, tx);

      return formatCart(updatedCart);
    });
  },

  async clearCart(userId) {
    return runCartTransaction(userId, async (tx) => {
      const cart = await cartRepository.findByUserId(userId, tx);

      if (!cart) {
        return formatCart(null);
      }

      await cartRepository.clearItems(cart.id, tx);

      const updatedCart = await cartRepository.findByUserId(userId, tx);

      return formatCart(updatedCart);
    });
  },

  async mergeCart(userId, items) {
    return runCartTransaction(userId, async (tx) => {
      const cart = await cartRepository.findOrCreate(userId, tx);

      for (const item of items) {
        await addItemToCart(cart, item, tx);
      }

      const updatedCart = await cartRepository.findByUserId(userId, tx);

      return formatCart(updatedCart);
    });
  },
};
