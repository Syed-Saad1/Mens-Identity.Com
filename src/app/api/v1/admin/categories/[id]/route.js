import { adminHandler } from "@/utils/api/admin-handler";

import {
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
} from "@/controllers/category.controller";

export const GET = adminHandler(getCategoryByIdController);

export const PATCH = adminHandler(updateCategoryController);

export const DELETE = adminHandler(deleteCategoryController);
