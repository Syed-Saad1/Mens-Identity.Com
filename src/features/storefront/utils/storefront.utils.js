export function formatPrice(price) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function getVariantPrice(variant) {
  return variant.discountPrice ?? variant.price;
}

export function getAvailableVariants(product) {
  return (product.variants ?? []).filter(
    (variant) => variant.isActive !== false && variant.stock > 0,
  );
}

export function getProductPricing(product) {
  const activeVariants = (product.variants ?? []).filter(
    (variant) => variant.isActive !== false,
  );

  const availableVariants = getAvailableVariants(product);

  const variants = availableVariants.length
    ? availableVariants
    : activeVariants;

  if (!variants.length) {
    return null;
  }

  const sortedVariants = [...variants].sort(
    (a, b) => getVariantPrice(a) - getVariantPrice(b),
  );

  const cheapestVariant = sortedVariants[0];

  const minPrice = getVariantPrice(cheapestVariant);

  const maxPrice = getVariantPrice(sortedVariants[sortedVariants.length - 1]);

  const originalPrice = cheapestVariant.price;

  const hasDiscount = minPrice < originalPrice;

  const discountPercentage = hasDiscount
    ? Math.round(((originalPrice - minPrice) / originalPrice) * 100)
    : 0;

  return {
    minPrice,
    maxPrice,
    originalPrice,
    hasDiscount,
    discountPercentage,
    hasPriceRange: minPrice !== maxPrice,
  };
}

export function getProductStock(product) {
  return getAvailableVariants(product).reduce(
    (total, variant) => total + variant.stock,
    0,
  );
}

export function getProductImage(product) {
  return (
    product.images?.[0] ||
    product.variants?.find((variant) => variant.image)?.image ||
    null
  );
}

export function getDisplayVariant(product) {
  return (
    product.variants?.find(
      (variant) => variant.id === product.displayVariantId,
    ) ?? null
  );
}

export function getVariantDiscount(variant) {
  if (
    !variant ||
    variant.price <= 0 ||
    variant.discountPrice == null ||
    variant.discountPrice >= variant.price
  ) {
    return 0;
  }

  return Math.round(
    ((variant.price - variant.discountPrice) / variant.price) * 100,
  );
}

export function getProductCardData(product) {
  const variant = getDisplayVariant(product);

  const stock = product.matchedStock ?? 0;

  const discount = getVariantDiscount(variant);

  return {
    variant,

    sku: variant?.sku ?? "—",

    price: variant ? (variant.discountPrice ?? variant.price) : null,

    originalPrice: variant?.price ?? null,

    image: variant?.image || product.images?.[0] || null,

    stock,

    discount,

    isOutOfStock: stock <= 0,

    isLowStock: stock > 0 && stock <= 5,
  };
}
