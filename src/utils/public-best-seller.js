import "server-only";

import { getProductCardData } from "../features/storefront/utils/storefront.utils.js";

function isUsableImage(image) {
  if (typeof image !== "string") return false;

  try {
    const url = new URL(image);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

export function selectPublicBestSellers(rankedProducts, catalogProducts, limit = 4) {
  const catalogMap = new Map(catalogProducts.map((product) => [product.id, product]));
  const selected = [];

  for (const rankedProduct of rankedProducts) {
    if (!rankedProduct.productId) continue;

    const product = catalogMap.get(rankedProduct.productId);
    if (!product) continue;

    const card = getProductCardData(product);
    if (!card.variant || card.stock <= 0 || !isUsableImage(card.image)) {
      continue;
    }

    selected.push({
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: {
        name: product.category.name,
        slug: product.category.slug,
      },
      image: card.image,
      variantId: card.variant.id,
      sku: card.sku,
      price: card.price,
      originalPrice: card.originalPrice,
      discountPercentage: card.discount,
      stock: card.stock,
      currency: "PKR",
    });

    if (selected.length === limit) break;
  }

  return selected;
}
