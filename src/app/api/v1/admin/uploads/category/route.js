import { adminHandler } from "@/utils/api/admin-handler";

import { uploadCategoryImageController } from "@/controllers/upload.controller";

export const runtime = "nodejs";

export const POST = adminHandler(uploadCategoryImageController);
