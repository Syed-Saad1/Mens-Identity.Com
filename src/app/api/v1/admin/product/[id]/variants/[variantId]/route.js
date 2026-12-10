import { variantController } from "@/controllers/variant.controller";
import { adminHandler } from "@/utils/api/admin-handler";
import { handleError } from "@/utils/api/error-handler";
import { validateObjectId } from "@/utils/validate-object-id";

export async function GET(request, { params }) {
  try {
    await adminHandler(request);

    const { id, variantId } = await params;

    validateObjectId(id, "product ID");
    validateObjectId(variantId, "variant ID");

    return await variantController.getById(id, variantId);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    await adminHandler(request);

    const { id, variantId } = await params;

    validateObjectId(id, "product ID");
    validateObjectId(variantId, "variant ID");

    return await variantController.update(request, id, variantId);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    await adminHandler(request);

    const { id, variantId } = await params;

    validateObjectId(id, "product ID");
    validateObjectId(variantId, "variant ID");

    return await variantController.remove(id, variantId);
  } catch (error) {
    return handleError(error);
  }
}
