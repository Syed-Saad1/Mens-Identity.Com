import "server-only";

import { cloudinary } from "@/lib/cloudinary";
import { uploadConfig } from "@/config/upload.config";
import { ApiError } from "@/utils/api/api-error";

async function uploadImage(file, folder) {
  if (!(file instanceof File) || file.size === 0) {
    throw new ApiError({
      message: "Image file is required",
      code: "IMAGE_REQUIRED",
      status: 400,
    });
  }

  if (!uploadConfig.allowedImageTypes.includes(file.type)) {
    throw new ApiError({
      message: "Only JPEG, PNG and WebP images are allowed",
      code: "INVALID_IMAGE_TYPE",
      status: 400,
    });
  }

  if (file.size > uploadConfig.maxImageSize) {
    throw new ApiError({
      message: "Image cannot exceed 2 MB",
      code: "IMAGE_TOO_LARGE",
      status: 413,
    });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder || uploadConfig.folders.categories,
        resource_type: "image",
        allowed_formats: uploadConfig.allowedImageFormats,
        unique_filename: true,
        overwrite: false,
        transformation: [
          {
            width: 800,
            height: 800,
            crop: "limit",
          },
        ],
      },

      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    stream.on("error", reject);

    stream.end(buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}
export async function uploadCategoryImage(file) {
  return uploadImage(file, "categories");
}

export async function uploadProductImage(file) {
  return uploadImage(file, "products");
}
