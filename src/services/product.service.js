import { productRepository } from "@/repositories/product.repository";
import { variantRepository } from "@/repositories/variant.repository";
import { generateSlug, generateOptionKey } from "@/utils/product.utils";
import { HTTP_STATUS } from "@/constants/http-status";
import { categoryRepository } from "@/repositories/category.repository";
import { ApiError } from "@/utils/api/api-error";
export const productService = {
  async create(data) {
    const { variants = [], categoryId, ...productData } = data;

    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw new ApiError("Category not found", 404);
    }

    if (!category.isActive) {
      throw new ApiError("Category is inactive", 400);
    }

    const slug = generateSlug(productData.name);

    if (!slug) {
      throw new ApiError("Unable to generate product slug", 400);
    }

    const existingProduct = await productRepository.findBySlug(slug);

    if (existingProduct) {
      throw new ApiError("Product slug already exists", 409);
    }

    const preparedVariants = [];
    const skuSet = new Set();
    const optionKeySet = new Set();

    for (const variant of variants) {
      const sku = variant.sku.trim().toUpperCase();

      const optionKey = generateOptionKey(variant.color, variant.size);

      if (skuSet.has(sku)) {
        throw new ApiError(`Duplicate SKU: ${sku}`, 409);
      }

      if (optionKeySet.has(optionKey)) {
        throw new ApiError("Duplicate variant combination", 409);
      }

      const existingSku = await variantRepository.findBySku(sku);

      if (existingSku) {
        throw new ApiError(`SKU already exists: ${sku}`, 409);
      }

      skuSet.add(sku);
      optionKeySet.add(optionKey);

      preparedVariants.push({
        ...variant,
        sku,
        optionKey,
      });
    }

    try {
      return await productRepository.create({
        ...productData,
        slug,
        status: "DRAFT",

        category: {
          connect: {
            id: categoryId,
          },
        },

        variants: {
          create: preparedVariants,
        },
      });
    } catch (error) {
      if (error.code === "P2002") {
        throw new ApiError(
          "Product slug, SKU or variant combination already exists",
          409,
        );
      }

      throw error;
    }
  },
  async getById(id) {
    const product = await productRepository.findById(id);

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
    await this.getById(id);

    return productRepository.softDelete(id);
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
    const product = await this.getById(id);

    const { categoryId, ...updateData } = data;

    if (categoryId !== undefined) {
      const category = await categoryRepository.findById(categoryId);

      if (!category) {
        throw new ApiError("Category not found", 404);
      }

      if (!category.isActive) {
        throw new ApiError("Category is inactive", 400);
      }

      updateData.category = {
        connect: {
          id: categoryId,
        },
      };
    }

    const finalImages = data.images ?? product.images;

    if (product.status === "ACTIVE" && finalImages.length === 0) {
      throw new ApiError("An active product must have at least one image", 400);
    }

    return productRepository.update(id, updateData);
  },
  async updateStatus(id, status) {
    const product = await this.getById(id);

    if (status === "ACTIVE") {
      const category = await categoryRepository.findById(product.categoryId);

      if (!category || !category.isActive) {
        throw new ApiError("Product category must be active", 400);
      }

      if (!product.name.trim() || !product.description.trim()) {
        throw new ApiError("Product information is incomplete", 400);
      }

      if (product.images.length === 0) {
        throw new ApiError("At least one product image is required", 400);
      }

      const activeVariants = product.variants.filter(
        (variant) => variant.isActive,
      );

      if (activeVariants.length === 0) {
        throw new ApiError("At least one active variant is required", 400);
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
          message: "Product not found",
          status: HTTP_STATUS.NOT_FOUND,
          code: "PRODUCT_NOT_FOUND",
        });
      }
    }

    return productRepository.update(id, {
      status,
      ...(status === "ARCHIVED" && {
        isFeatured: false,
      }),
    });
  },
};
