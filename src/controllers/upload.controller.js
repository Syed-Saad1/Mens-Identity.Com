import "server-only";

import {
  uploadCategoryImage,
  uploadProductImage,
} from "@/services/upload.service";
import { ApiResponse } from "@/utils/api/api-response";
import { ApiError } from "@/utils/api/api-error";

export async function uploadCategoryImageController(request) {
  let formData;

  try {
    formData = await request.formData();
  } catch {
    throw new ApiError({
      message: "Invalid multipart form data",
      code: "INVALID_FORM_DATA",
      status: 400,
    });
  }

  const file = formData.get("image");

  const image = await uploadCategoryImage(file);

  return ApiResponse.success({
    message: "Image uploaded successfully",
    data: image,
    status: 201,
  });
}
export async function uploadProductImageController(request) {
  const formData = await request.formData();

  const file = formData.get("image");

  if (!file) {
    throw new ApiError({ status: 400, message: "Image is required" });
  }

  const result = await uploadProductImage(file);

  return Response.json(
    {
      success: true,
      message: "Product image uploaded successfully",
      data: result,
    },
    { status: 200 },
  );
}
