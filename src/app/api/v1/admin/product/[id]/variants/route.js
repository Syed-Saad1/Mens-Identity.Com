import { variantController } from "@/controllers/variant.controller";
import { adminHandler } from "@/utils/api/admin-handler";
import { handleError } from "@/utils/api/error-handler";
import { validateObjectId } from "@/utils/validate-object-id";

export async function GET(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await variantController.getAll(id);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request, { params }) {
  try {
    await adminHandler(request);

    const { id } = await params;

    validateObjectId(id, "product ID");

    return await variantController.create(request, id);
  } catch (error) {
    return handleError(error);
  }
}
