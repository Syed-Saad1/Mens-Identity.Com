import "server-only";

export async function lockCategory(categoryId, tx) {
  await tx.category.update({
    where: {
      id: categoryId,
    },

    data: {
      checkoutVersion: {
        increment: 1,
      },
    },

    select: {
      id: true,
    },
  });
}

export async function lockProduct(productId, tx) {
  await tx.product.update({
    where: {
      id: productId,
    },

    data: {
      checkoutVersion: {
        increment: 1,
      },
    },

    select: {
      id: true,
    },
  });
}

export async function lockCheckoutCatalog(items, tx) {
  const variantIds = [...new Set(items.map((item) => item.variantId))];

  const variants = await tx.productVariant.findMany({
    where: {
      id: {
        in: variantIds,
      },
    },

    select: {
      productId: true,

      product: {
        select: {
          categoryId: true,
        },
      },
    },
  });

  const categoryIds = [
    ...new Set(variants.map((variant) => variant.product.categoryId)),
  ].sort();

  const productIds = [
    ...new Set(variants.map((variant) => variant.productId)),
  ].sort();

  for (const categoryId of categoryIds) {
    await lockCategory(categoryId, tx);
  }

  for (const productId of productIds) {
    await lockProduct(productId, tx);
  }
}
