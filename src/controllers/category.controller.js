import "server-only";
import * as categoryService from "@/services/category.service";
import { getPublicCategories } from "@/services/category.service";
import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  categoryQuerySchema,
} from "@/validators/category.validator";
import { ApiResponse } from "@/utils/api/api-response";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "@/utils/api/validate-request";
import { handleError } from "@/utils/api/error-handler";
import { NextResponse } from "next/server";

export async function createCategoryController(request) {
  const data = await validateBody(request, createCategorySchema);

  const category = await categoryService.createCategory(data);

  return ApiResponse.success({
    message: "Category created successfully",
    data: category,
    status: 201,
  });
}
export async function getCategoriesController(request) {
  const query = await validateQuery(request, categoryQuerySchema);

  const result = await categoryService.getCategories(query);

  const response = ApiResponse.success({
    message: "Categories fetched successfully",
    data: result,
    status: 200,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}
export async function getCategoryByIdController(request, context) {
  const { id } = await validateParams(context, categoryIdSchema);

  const category = await categoryService.getCategoryById(id);

  const response = ApiResponse.success({
    message: "Category fetched successfully",
    data: category,
    status: 200,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}
export async function getPublicCategoriesController() {
  try {
    const categories = await getPublicCategories();

    return NextResponse.json(
      {
        success: true,
        message: "Categories retrieved successfully",
        data: categories,
      },
      { status: 200 },
    );
  } catch (error) {
    return handleError(error);
  }
}
export async function updateCategoryController(request, context) {
  const { id } = await validateParams(context, categoryIdSchema);

  const data = await validateBody(request, updateCategorySchema);

  const category = await categoryService.updateCategory(id, data);

  return ApiResponse.success({
    message: "Category updated successfully",
    data: category,
    status: 200,
  });
}
export async function deleteCategoryController(request, context) {
  const { id } = await validateParams(context, categoryIdSchema);

  await categoryService.deleteCategory(id);

  return ApiResponse.success({
    message: "Category deleted successfully",
    data: null,
    status: 200,
  });
}
