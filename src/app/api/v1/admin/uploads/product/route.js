import { uploadProductImageController } from "@/controllers/upload.controller";
import { adminHandler } from "@/utils/api/admin-handler";

export const runtime = "nodejs";

export const POST = adminHandler(uploadProductImageController);
