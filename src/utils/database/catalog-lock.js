import "server-only";
import { ApiError } from "@/utils/api/api-error";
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

  if (variantIds.length === 0) {
    throw new ApiError({
      status: 400,
      code: "EMPTY_CART",
      message: "Your cart is empty",
    });
  }

  const variants = await tx.productVariant.findMany({
    where: {
      id: {
        in: variantIds,
      },
    },

    select: {
      id: true,
      productId: true,

      product: {
        select: {
          categoryId: true,
        },
      },
    },
  });

  if (
    variants.length !== variantIds.length ||
    variants.some((variant) => !variant.product?.categoryId)
  ) {
    throw new ApiError({
      status: 409,
      code: "CATALOG_CONFLICT",
      message:
        "Some products are no longer available. Please review your cart.",
    });
  }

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
