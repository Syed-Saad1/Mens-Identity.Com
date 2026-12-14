import {
  SHIPPING_CHARGE,
  MAX_CART_ITEM_QUANTITY,
} from "@/constants/cart.constants";

export function createGuestCartItem(product, variant, quantity = 1) {
  return {
    id: variant.id,
    variantId: variant.id,
    quantity,

    product: {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: variant.image || product.images?.[0] || null,
    },

    variant: {
      name: variant.name,
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      price: variant.price,
      discountPrice: variant.discountPrice,
      stock: variant.stock,
    },
  };
}

export function calculateGuestCart(items = []) {
  const formattedItems = items.map((item) => {
    const unitPrice = item.variant.discountPrice ?? item.variant.price;

    const isAvailable =
      item.quantity > 0 &&
      item.quantity <= MAX_CART_ITEM_QUANTITY &&
      item.quantity <= item.variant.stock;

    return {
      ...item,
      unitPrice: isAvailable ? unitPrice : null,

      totalPrice: isAvailable ? unitPrice * item.quantity : 0,

      isAvailable,

      unavailableReason: isAvailable
        ? null
        : "Requested quantity is unavailable",
    };
  });

  const availableItems = formattedItems.filter((item) => item.isAvailable);

  const subtotal = availableItems.reduce(
    (sum, item) => sum + item.totalPrice,
    0,
  );

  const totalQuantity = formattedItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const shippingCharge = availableItems.length > 0 ? SHIPPING_CHARGE : 0;

  const hasUnavailableItems = formattedItems.some((item) => !item.isAvailable);

  return {
    id: null,

    items: formattedItems,

    summary: {
      currency: "PKR",
      totalItems: formattedItems.length,
      totalQuantity,
      subtotal,
      shippingCharge,
      total: subtotal + shippingCharge,
      hasUnavailableItems,

      canCheckout: false,
    },
  };
}
