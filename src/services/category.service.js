import "server-only";
import { categoryRepository } from "@/repositories/category.repository";

import { generateSlug } from "@/utils/slug";
import { ApiError } from "@/utils/api/api-error";
import { withTransaction } from "@/utils/api/transaction";

function categoryNotFound() {
  return new ApiError({
    message: "Category not found",
    code: "CATEGORY_NOT_FOUND",
    status: 404,
  });
}

export async function createCategory(data) {
  const slug = generateSlug(data.name);

  if (!slug) {
    throw new ApiError({
      message: "Category name cannot generate a valid slug",
      code: "INVALID_CATEGORY_SLUG",
      status: 400,
    });
  }

  const existingCategory = await categoryRepository.findBySlug(slug);

  if (existingCategory) {
    throw new ApiError({
      message: "Category already exists",
      code: "CATEGORY_ALREADY_EXISTS",
      status: 409,
    });
  }

  return categoryRepository.create({
    ...data,
    slug,
  });
}

export async function getCategoryById(id) {
  const category = await categoryRepository.findById(id);

  if (!category) {
    throw categoryNotFound();
  }

  return category;
}

export async function getCategories(query) {
  const { page, limit, search, status } = query;

  const skip = (page - 1) * limit;
  const where = {};

  if (search) {
    where.OR = [
      {
        name: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        slug: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (status !== "all") {
    where.isActive = status === "active";
  }

  const [categories, total] = await Promise.all([
    categoryRepository.findMany({
      skip,
      take: limit,
      where,
    }),

    categoryRepository.count(where),
  ]);

  return {
    categories,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updateCategory(id, data) {
  await getCategoryById(id);

  return categoryRepository.update(id, data);
}

export async function deleteCategory(id) {
  return withTransaction(async (tx) => {
    const category = await tx.category.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!category) {
      throw categoryNotFound();
    }

    await tx.category.update({
      where: { id },
      data: {
        updatedAt: new Date(),
      },
    });

    const productCount = await categoryRepository.countProducts(id, tx);

    if (productCount > 0) {
      throw new ApiError({
        message: "Cannot delete a category containing products",
        code: "CATEGORY_HAS_PRODUCTS",
        status: 409,
      });
    }

    await categoryRepository.delete(id, tx);
  });
}
