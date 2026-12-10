import { productController } from "@/controllers/product.controller";
import { adminHandler } from "@/utils/api/admin-handler";
import { handleError } from "@/utils/api/error-handler";
import { validateObjectId } from "@/utils/validate-object-id";
export async function GET(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await productController.getById(id);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await productController.update(request, id);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await productController.remove(id);
  } catch (error) {
    return handleError(error);
  }
}
