import "server-only";

import { prisma } from "@/lib/prisma";

export const bestSellerRepository = {
  async findResolvableVariantsByIds(variantIds) {
    if (!variantIds.length) return [];

    // Avoid traversing required relations here: historical order items may point
    // to a variant whose product or category no longer exists.
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      select: { id: true, productId: true },
    });

    const productIds = [...new Set(variants.map((variant) => variant.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, categoryId: true },
    });

    const categoryIds = [...new Set(products.map((product) => product.categoryId))];
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    });

    const productMap = new Map(products.map((product) => [product.id, product]));
    const categoryMap = new Map(categories.map((category) => [category.id, category]));

    return variants.flatMap((variant) => {
      const product = productMap.get(variant.productId);
      if (!product) return [];

      return [{
        id: variant.id,
        productId: variant.productId,
        product: {
          name: product.name,
          category: categoryMap.get(product.categoryId) ?? null,
        },
      }];
    });
  },
};
