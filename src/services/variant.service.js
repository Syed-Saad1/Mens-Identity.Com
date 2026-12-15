import "server-only";

import { prisma } from "@/lib/prisma";
import { productRepository } from "@/repositories/product.repository";
import { variantRepository } from "@/repositories/variant.repository";
import { ApiError } from "@/utils/api/api-error";
import { generateOptionKey } from "@/utils/product.utils";

import { runTransaction } from "@/utils/database/run-transaction";

import { lockCategory, lockProduct } from "@/utils/database/catalog-lock";
async function requireProduct(productId, db = prisma) {
  const product = await productRepository.findById(productId, db);

  if (!product) {
    throw new ApiError({
      message: "Product not found",
      status: 404,
      code: "PRODUCT_NOT_FOUND",
    });
  }

  return product;
}

async function lockVariantCatalog(product, tx) {
  await lockCategory(product.categoryId, tx);

  await lockProduct(product.id, tx);
}

function validateVariantPricing(data) {
  if (
    !Number.isInteger(data.price) ||
    data.price <= 0 ||
    data.price > 2147483647
  ) {
    throw new ApiError({
      message: "Invalid variant price",
      status: 400,
      code: "INVALID_VARIANT_PRICE",
    });
  }

  if (
    data.discountPrice != null &&
    (!Number.isInteger(data.discountPrice) ||
      data.discountPrice <= 0 ||
      data.discountPrice >= data.price)
  ) {
    throw new ApiError({
      message: "Discount price must be positive and lower than original price",
      status: 400,
      code: "INVALID_DISCOUNT_PRICE",
    });
  }
}
export const variantService = {
  async create(productId, data) {
    try {
      return await runTransaction(async (tx) => {
        const product = await requireProduct(productId, tx);

        await lockVariantCatalog(product, tx);

        if (product.status === "ARCHIVED") {
          throw new ApiError({
            message: "Cannot add variants to an archived product",
            status: 400,
            code: "PRODUCT_ARCHIVED",
          });
        }

        validateVariantPricing(data);

        const sku = data.sku.trim().toUpperCase();

        const optionKey = generateOptionKey(data.color, data.size);

        const existingSku = await variantRepository.findBySku(sku, tx);

        if (existingSku) {
          throw new ApiError({
            message: "SKU already exists",
            status: 409,
            code: "SKU_ALREADY_EXISTS",
          });
        }

        const existingVariant = await variantRepository.findByOptionKey(
          productId,
          optionKey,
          tx,
        );

        if (existingVariant) {
          throw new ApiError({
            message: "Variant already exists",
            status: 409,
            code: "VARIANT_ALREADY_EXISTS",
          });
        }

        return variantRepository.create(
          {
            ...data,
            sku,
            optionKey,

            product: {
              connect: {
                id: productId,
              },
            },
          },
          tx,
        );
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError({
          message: "Duplicate SKU or variant",
          status: 409,
          code: "VARIANT_UNIQUE_CONSTRAINT",
        });
      }

      throw error;
    }
  },

  async getAll(productId) {
    await requireProduct(productId);

    return variantRepository.findByProductId(productId);
  },

  async getById(productId, variantId, db = prisma) {
    await requireProduct(productId, db);

    const variant = await variantRepository.findById(variantId, db);

    if (!variant || variant.productId !== productId) {
      throw new ApiError({
        message: "Variant not found",
        status: 404,
        code: "VARIANT_NOT_FOUND",
      });
    }

    return variant;
  },

  async update(productId, variantId, data) {
    try {
      return await runTransaction(async (tx) => {
        const product = await requireProduct(productId, tx);

        await lockVariantCatalog(product, tx);

        const variant = await this.getById(productId, variantId, tx);

        if (product.status === "ARCHIVED") {
          throw new ApiError({
            message: "Cannot update an archived product variant",
            status: 400,
            code: "PRODUCT_ARCHIVED",
          });
        }

        const { stock, expectedStockVersion, ...variantData } = data;

        const finalData = {
          ...variant,
          ...variantData,

          ...(stock !== undefined && { stock }),
        };
        validateVariantPricing(finalData);

        const sku = finalData.sku.trim().toUpperCase();

        const optionKey = generateOptionKey(finalData.color, finalData.size);

        const existingSku = await variantRepository.findBySku(sku, tx);

        if (existingSku && existingSku.id !== variantId) {
          throw new ApiError({
            message: "SKU already exists",
            status: 409,
            code: "SKU_ALREADY_EXISTS",
          });
        }

        const existingOption = await variantRepository.findByOptionKey(
          productId,
          optionKey,
          tx,
        );

        if (existingOption && existingOption.id !== variantId) {
          throw new ApiError({
            message: "Variant combination already exists",
            status: 409,
            code: "VARIANT_ALREADY_EXISTS",
          });
        }

        if (
          product.status === "ACTIVE" &&
          variant.isActive &&
          finalData.isActive === false
        ) {
          const activeCount = await variantRepository.count(
            {
              productId,
              isActive: true,
            },
            tx,
          );

          if (activeCount <= 1) {
            throw new ApiError({
              message: "An active product must have an active variant",
              status: 400,
              code: "ACTIVE_VARIANT_REQUIRED",
            });
          }
        }

        if (stock !== undefined) {
          const result = await variantRepository.updateStock(
            variantId,
            stock,
            expectedStockVersion,
            tx,
          );

          if (result.count !== 1) {
            throw new ApiError({
              message: "Stock has changed. Refresh the variant and try again.",
              status: 409,
              code: "STOCK_VERSION_CONFLICT",
            });
          }
        }

        return variantRepository.update(
          variantId,
          {
            ...variantData,
            sku,
            optionKey,
          },
          tx,
        );
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError({
          message: "Duplicate SKU or variant combination",
          status: 409,
          code: "VARIANT_UNIQUE_CONSTRAINT",
        });
      }

      throw error;
    }
  },

  async remove(productId, variantId) {
    return this.update(productId, variantId, {
      isActive: false,
    });
  },
};
