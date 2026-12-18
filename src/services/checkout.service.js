import "server-only";

import { prisma } from "@/lib/prisma";

import { checkoutRepository } from "@/repositories/checkout.repository";
import { addressRepository } from "@/repositories/address.repository";

import { ApiError } from "@/utils/api/api-error";

import { MAX_CART_ITEM_QUANTITY } from "@/constants/cart.constants";

import { calculateCheckoutPricing } from "@/utils/checkout/checkout-pricing";

import { generateCheckoutFingerprint } from "@/utils/checkout/checkout-fingerprint";

function validateCartItem(item) {
  const variant = item.variant;
  const product = variant?.product;

  if (
    !variant ||
    !product ||
    product.deletedAt ||
    product.status !== "ACTIVE" ||
    !product.category?.isActive ||
    !variant.isActive
  ) {
    throw new ApiError({
      status: 409,
      code: "PRODUCT_UNAVAILABLE",
      message: "One or more cart items are unavailable",
    });
  }

  if (
    !Number.isInteger(item.quantity) ||
    item.quantity < 1 ||
    item.quantity > MAX_CART_ITEM_QUANTITY
  ) {
    throw new ApiError({
      status: 409,
      code: "INVALID_CART_QUANTITY",
      message: `Invalid quantity for ${product.name}`,
    });
  }

  if (variant.stock < item.quantity) {
    throw new ApiError({
      status: 409,
      code: "INSUFFICIENT_STOCK",
      message: `Insufficient stock for ${product.name}`,
    });
  }

  if (!Number.isInteger(variant.price) || variant.price <= 0) {
    throw new ApiError({
      status: 409,
      code: "INVALID_PRODUCT_PRICE",
      message: `Invalid price for ${product.name}`,
    });
  }

  if (
    variant.discountPrice != null &&
    (!Number.isInteger(variant.discountPrice) ||
      variant.discountPrice <= 0 ||
      variant.discountPrice >= variant.price)
  ) {
    throw new ApiError({
      status: 409,
      code: "INVALID_DISCOUNT_PRICE",
      message: `Invalid discount price for ${product.name}`,
    });
  }
}

function prepareOrderItem(item) {
  validateCartItem(item);

  const variant = item.variant;
  const product = variant.product;

  const unitPrice = variant.price;

  const effectivePrice = variant.discountPrice ?? unitPrice;

  const discountPerUnit = unitPrice - effectivePrice;

  return {
    variantId: variant.id,

    productName: product.name,
    variantName: variant.name,
    sku: variant.sku,

    image: variant.image || product.images?.[0] || null,

    color: variant.color ?? null,
    size: variant.size ?? null,

    quantity: item.quantity,
    unitPrice,
    discountPerUnit,

    totalPrice: effectivePrice * item.quantity,
  };
}

function prepareDeliveryAddress(address) {
  return {
    fullName: address.fullName,
    phone: address.phone,
    addressLine: address.addressLine,
    city: address.city,
    province: address.province,
    postalCode: address.postalCode ?? null,
    country: address.country,
    landmark: address.landmark ?? null,
  };
}

export const checkoutService = {
  async prepareCheckout(userId, data, db = prisma) {
    const address = await addressRepository.findById(
      data.addressId,
      userId,
      db,
    );

    if (!address) {
      throw new ApiError({
        status: 404,
        code: "ADDRESS_NOT_FOUND",
        message: "Delivery address not found",
      });
    }

    if (address.country !== "Pakistan") {
      throw new ApiError({
        status: 409,
        code: "UNSUPPORTED_DELIVERY_COUNTRY",
        message: "Delivery is only available in Pakistan",
      });
    }

    const cart = await checkoutRepository.findCart(userId, db);

    if (!cart || cart.items.length === 0) {
      throw new ApiError({
        status: 400,
        code: "CART_EMPTY",
        message: "Your shopping cart is empty",
      });
    }

    const items = cart?.items?.map(prepareOrderItem);

    const deliveryAddress = prepareDeliveryAddress(address);

    const pricing = calculateCheckoutPricing(items);

    const checkoutFingerprint = generateCheckoutFingerprint({
      userId,
      cartId: cart?.id,
      addressId: address?.id,
      deliveryAddress,
      paymentMethod: data.paymentMethod,
      items,
      pricing,
    });

    return {
      cartId: cart?.id,
      addressId: address?.id,
      deliveryAddress,
      paymentMethod: data.paymentMethod,
      items,
      pricing,
      checkoutFingerprint,
    };
  },

  async previewCheckout(userId, data) {
    return this.prepareCheckout(userId, data);
  },

  async validateCheckout(userId, data, db = prisma) {
    const checkout = await this.prepareCheckout(userId, data, db);

    if (checkout.pricing.totalAmount !== data.expectedTotal) {
      throw new ApiError({
        status: 409,
        code: "CHECKOUT_PRICE_CHANGED",
        message: "Checkout price has changed. Please review your order.",
      });
    }

    if (checkout.checkoutFingerprint !== data.checkoutFingerprint) {
      throw new ApiError({
        status: 409,
        code: "CHECKOUT_CHANGED",
        message: "Checkout information has changed. Please review your order.",
      });
    }

    return checkout;
  },
};
