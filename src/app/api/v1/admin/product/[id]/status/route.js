import { productController } from "@/controllers/product.controller";
import { adminHandler } from "@/utils/api/admin-handler";
import { handleError } from "@/utils/api/error-handler";
import { validateObjectId } from "@/utils/validate-object-id";

export async function PATCH(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await productController.updateStatus(request, id);
  } catch (error) {
    return handleError(error);
  }
}
