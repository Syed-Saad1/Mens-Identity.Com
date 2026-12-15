import "server-only";
import { productRepository } from "@/repositories/product.repository";
import { variantRepository } from "@/repositories/variant.repository";
import { generateSlug, generateOptionKey } from "@/utils/product.utils";
import { HTTP_STATUS } from "@/constants/http-status";
import { categoryRepository } from "@/repositories/category.repository";
import { ApiError } from "@/utils/api/api-error";
import { prisma } from "@/lib/prisma";
import { runTransaction } from "@/utils/database/run-transaction";
import { lockCategory, lockProduct } from "@/utils/database/catalog-lock";
function getPublicProductWhere() {
  return {
    status: "ACTIVE",

    AND: [
      {
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
      },
    ],

    category: {
      is: {
        isActive: true,
      },
    },

    variants: {
      some: {
        isActive: true,
      },
    },
  };
}

export const productService = {
  async create(data) {
    try {
      return await runTransaction(async (tx) => {
        const { variants = [], categoryId, ...productData } = data;

        const category = await categoryRepository.findById(categoryId, tx);

        if (!category) {
          throw new ApiError({
            message: "Category not found",
            status: HTTP_STATUS.NOT_FOUND,
            code: "CATEGORY_NOT_FOUND",
          });
        }

        await lockCategory(categoryId, tx);

        if (!category.isActive) {
          throw new ApiError({
            message: "Category is inactive",
            status: 400,
            code: "CATEGORY_INACTIVE",
          });
        }

        const slug = generateSlug(productData.name);

        if (!slug) {
          throw new ApiError({
            message: "Unable to generate product slug",
            status: 400,
            code: "INVALID_PRODUCT_SLUG",
          });
        }

        const existingProduct = await productRepository.findBySlug(slug, tx);

        if (existingProduct) {
          throw new ApiError({
            message: "Product slug already exists",
            status: 409,
            code: "PRODUCT_ALREADY_EXISTS",
          });
        }

        const preparedVariants = [];
        const skuSet = new Set();
        const optionKeySet = new Set();

        for (const variant of variants) {
          const sku = variant.sku.trim().toUpperCase();

          const optionKey = generateOptionKey(variant.color, variant.size);

          if (skuSet.has(sku)) {
            throw new ApiError({
              message: `Duplicate SKU: ${sku}`,
              status: 409,
              code: "DUPLICATE_SKU",
            });
          }

          if (optionKeySet.has(optionKey)) {
            throw new ApiError({
              message: "Duplicate variant combination",
              status: 409,
              code: "DUPLICATE_VARIANT_COMBINATION",
            });
          }

          const existingSku = await variantRepository.findBySku(sku, tx);

          if (existingSku) {
            throw new ApiError({
              message: `SKU already exists: ${sku}`,
              status: 409,
              code: "SKU_ALREADY_EXISTS",
            });
          }

          skuSet.add(sku);
          optionKeySet.add(optionKey);

          preparedVariants.push({
            ...variant,
            sku,
            optionKey,
          });
        }

        return productRepository.create(
          {
            ...productData,
            slug,
            status: "DRAFT",
            deletedAt: null,

            category: {
              connect: {
                id: categoryId,
              },
            },

            variants: {
              create: preparedVariants,
            },
          },
          tx,
        );
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError({
          message: "Product slug, SKU or variant combination already exists",
          status: 409,
          code: "PRODUCT_UNIQUE_CONSTRAINT",
        });
      }

      throw error;
    }
  },

  async getById(id, db = prisma) {
    const product = await productRepository.findById(id, db);

    if (!product) {
      throw new ApiError({
        message: "Product not found",
        status: HTTP_STATUS.NOT_FOUND,
        code: "PRODUCT_NOT_FOUND",
      });
    }

    return product;
  },

  async remove(id) {
    return runTransaction(async (tx) => {
      const product = await this.getById(id, tx);

      await lockCategory(product.categoryId, tx);

      await lockProduct(id, tx);

      return productRepository.softDelete(id, tx);
    });
  },

  async getAll(query) {
    const { page = 1, limit = 10, search, categoryId, status } = query;

    const where = {
      AND: [
        {
          OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        },
      ],
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          brand: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          variants: {
            some: {
              sku: {
                contains: search,
                mode: "insensitive",
              },
            },
          },
        },
      ];
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      productRepository.findMany({
        where,
        skip,
        take: limit,

        orderBy: [{ createdAt: "desc" }, { id: "desc" }],

        include: {
          category: true,
          variants: true,
        },
      }),

      productRepository.count(where),
    ]);

    return {
      products,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  },

  async update(id, data) {
    return runTransaction(async (tx) => {
      const product = await this.getById(id, tx);

      const { categoryId, ...updateData } = data;

      const targetCategoryId = categoryId ?? product.categoryId;

      const categoryIds = [
        ...new Set([product.categoryId, targetCategoryId]),
      ].sort();

      for (const id of categoryIds) {
        const category = await categoryRepository.findById(id, tx);

        if (!category) {
          throw new ApiError({
            message: "Category not found",
            status: HTTP_STATUS.NOT_FOUND,
            code: "CATEGORY_NOT_FOUND",
          });
        }

        await lockCategory(id, tx);

        if (
          categoryId !== undefined &&
          id === targetCategoryId &&
          !category.isActive
        ) {
          throw new ApiError({
            message: "Category is inactive",
            status: 400,
            code: "CATEGORY_INACTIVE",
          });
        }
      }

      await lockProduct(id, tx);

      if (categoryId !== undefined) {
        updateData.category = {
          connect: {
            id: categoryId,
          },
        };
      }

      const finalImages = data.images ?? product.images;

      if (product.status === "ACTIVE" && finalImages.length === 0) {
        throw new ApiError({
          message: "An active product must have at least one image",
          status: 400,
          code: "PRODUCT_IMAGE_REQUIRED",
        });
      }

      return productRepository.update(id, updateData, tx);
    });
  },

  async updateStatus(id, status) {
    return runTransaction(async (tx) => {
      const product = await this.getById(id, tx);

      const category = await categoryRepository.findById(
        product.categoryId,
        tx,
      );

      if (!category) {
        throw new ApiError({
          message: "Category not found",
          status: 404,
          code: "CATEGORY_NOT_FOUND",
        });
      }

      await lockCategory(product.categoryId, tx);

      await lockProduct(id, tx);

      if (status === "ACTIVE") {
        if (!category.isActive) {
          throw new ApiError({
            message: "Product category must be active",
            status: 400,
            code: "PRODUCT_CATEGORY_INACTIVE",
          });
        }

        if (!product.name.trim() || !product.description.trim()) {
          throw new ApiError({
            message: "Product information is incomplete",
            status: 400,
            code: "PRODUCT_INFORMATION_INCOMPLETE",
          });
        }

        if (product.images.length === 0) {
          throw new ApiError({
            message: "At least one product image is required",
            status: 400,
            code: "PRODUCT_IMAGE_REQUIRED",
          });
        }

        const activeVariants = product.variants.filter(
          (variant) => variant.isActive,
        );

        if (activeVariants.length === 0) {
          throw new ApiError({
            message: "At least one active variant is required",
            status: 400,
            code: "ACTIVE_VARIANT_REQUIRED",
          });
        }

        const invalidVariant = activeVariants.some(
          (variant) =>
            variant.price <= 0 ||
            variant.stock < 0 ||
            (variant.discountPrice != null &&
              (variant.discountPrice <= 0 ||
                variant.discountPrice >= variant.price)),
        );

        if (invalidVariant) {
          throw new ApiError({
            message: "Product variant pricing or stock is invalid",
            status: 400,
            code: "INVALID_PRODUCT_VARIANT",
          });
        }
      }

      return productRepository.update(
        id,
        {
          status,

          ...(status === "ARCHIVED" && {
            isFeatured: false,
          }),
        },
        tx,
      );
    });
  },

  async getPublicProducts(query) {
    const { page = 1, limit = 12 } = query;

    const { products, total } =
      await productRepository.findPublicProductsAdvanced(query);

    const totalPages = Math.ceil(total / limit);

    return {
      products,

      pagination: {
        page,
        limit,
        total,
        totalPages,

        hasNextPage: page < totalPages,

        hasPreviousPage: page > 1,
      },
    };
  },

  async getPublicProductBySlug(slug) {
    const product = await productRepository.findPublicProductBySlug(
      slug,
      getPublicProductWhere(),
    );

    if (!product) {
      throw new ApiError({
        message: "Product not found",
        status: HTTP_STATUS.NOT_FOUND,
        code: "PRODUCT_NOT_FOUND",
      });
    }

    return product;
  },
};
