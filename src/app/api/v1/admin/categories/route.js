import { adminHandler } from "@/utils/api/admin-handler";

import {
  createCategoryController,
  getCategoriesController,
} from "@/controllers/category.controller";

export const GET = adminHandler(getCategoriesController);

export const POST = adminHandler(createCategoryController);
