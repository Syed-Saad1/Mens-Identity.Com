import { productController } from "@/controllers/product.controller";
import { adminHandler } from "@/utils/api/admin-handler";
import { handleError } from "@/utils/api/error-handler";

export async function GET(request) {
  try {
    await adminHandler(request);

    return await productController.getAll(request);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request) {
  try {
    await adminHandler(request);

    return await productController.create(request);
  } catch (error) {
    return handleError(error);
  }
}
