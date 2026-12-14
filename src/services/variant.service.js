import { productRepository } from "@/repositories/product.repository";
import { variantRepository } from "@/repositories/variant.repository";
import { ApiError } from "@/utils/api/api-error";
import { generateOptionKey } from "@/utils/product.utils";

export const variantService = {
  async create(productId, data) {
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    if (product.status === "ARCHIVED") {
      throw new ApiError("Cannot add variants to an archived product", 400);
    }

    const sku = data.sku.trim().toUpperCase();

    const optionKey = generateOptionKey(data.color, data.size);

    const existingSku = await variantRepository.findBySku(sku);

    if (existingSku) {
      throw new ApiError("SKU already exists", 409);
    }

    const existingVariant = await variantRepository.findByOptionKey(
      productId,
      optionKey,
    );

    if (existingVariant) {
      throw new ApiError("Variant already exists", 409);
    }

    try {
      return await variantRepository.create({
        ...data,
        sku,
        optionKey,

        product: {
          connect: {
            id: productId,
          },
        },
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError("Duplicate SKU or variant", 409);
      }

      throw error;
    }
  },
  async getAll(productId) {
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    return variantRepository.findByProductId(productId);
  },
  async getById(productId, variantId) {
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    const variant = await variantRepository.findById(variantId, tx);

    if (!variant || variant.productId !== productId) {
      throw new ApiError("Variant not found", 404);
    }

    return variant;
  },
  async update(productId, variantId, data) {
    const variant = await this.getById(productId, variantId);

    const product = await productRepository.findById(productId);

    if (product.status === "ARCHIVED") {
      throw new ApiError("Cannot update an archived product variant", 400);
    }

    const finalData = {
      ...variant,
      ...data,
    };

    if (
      finalData.discountPrice != null &&
      finalData.discountPrice >= finalData.price
    ) {
      throw new ApiError(
        "Discount price must be lower than original price",
        400,
      );
    }

    const sku = finalData.sku.trim().toUpperCase();

    const optionKey = generateOptionKey(finalData.color, finalData.size);

    const existingSku = await variantRepository.findBySku(sku);

    if (existingSku && existingSku.id !== variantId) {
      throw new ApiError("SKU already exists", 409);
    }

    const existingOption = await variantRepository.findByOptionKey(
      productId,
      optionKey,
    );

    if (existingOption && existingOption.id !== variantId) {
      throw new ApiError("Variant combination already exists", 409);
    }

    if (
      product.status === "ACTIVE" &&
      variant.isActive &&
      finalData.isActive === false
    ) {
      const activeCount = await variantRepository.count({
        productId,
        isActive: true,
      });

      if (activeCount <= 1) {
        throw new ApiError(
          "An active product must have an active variant",
          400,
        );
      }
    }

    try {
      return await variantRepository.update(variantId, {
        ...data,
        sku,
        optionKey,
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError("Duplicate SKU or variant combination", 409);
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
