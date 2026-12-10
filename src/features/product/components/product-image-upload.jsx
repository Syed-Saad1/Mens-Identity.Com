"use client";

import { useRef } from "react";
import { CloudUpload, X, Loader2 } from "lucide-react";

import { toast } from "sonner";
import { useUploadProductImage } from "../hooks/use-upload-product-image";
import Image from "next/image";

const MAX_IMAGES = 10;

export default function ProductImageUpload({
  images = [],
  onChange,
  onUploadingChange,
  disabled = false,
}) {
  const inputRef = useRef(null);

  const uploadImage = useUploadProductImage();

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = "";

    if (!files.length) return;

    if (images.length + files.length > MAX_IMAGES) {
      toast.error("You can upload a maximum of 10 images");
      return;
    }

    const uploadedImages = [...images];

    onUploadingChange?.(true);

    try {
      for (const file of files) {
        try {
          const response = await uploadImage.mutateAsync(file);

          uploadedImages.push(response.data.url);

          onChange([...uploadedImages]);
        } catch {
          // Upload hook handles the error notification.
          // Continue uploading remaining files.
        }
      }

      if (uploadedImages.length > images.length) {
        toast.success("Product images uploaded");
      }
    } finally {
      onUploadingChange?.(false);
    }
  };

  const removeImage = (index) => {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold text-slate-900">Product Images</h2>

        <p className="mt-1 text-sm text-slate-500">
          Upload up to 10 images. The first image is used as the primary product
          image.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleUpload}
        className="hidden"
        disabled={disabled || uploadImage.isPending}
      />

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="relative aspect-square overflow-hidden rounded-lg border border-slate-200"
            >
              <Image
                height={100}
                width={100}
                src={image}
                alt={`Product image ${index + 1}`}
                className="size-full object-cover"
              />

              {index === 0 && (
                <span className="absolute bottom-2 left-2 rounded bg-slate-900 px-2 py-1 text-xs text-white">
                  Primary
                </span>
              )}

              <button
                type="button"
                aria-label={`Remove image ${index + 1}`}
                disabled={disabled || uploadImage.isPending}
                onClick={() => removeImage(index)}
                className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-slate-700 shadow hover:text-red-600 disabled:opacity-50"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < MAX_IMAGES && (
        <button
          type="button"
          disabled={disabled || uploadImage.isPending}
          onClick={() => inputRef.current?.click()}
          className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-6 hover:bg-slate-50 disabled:opacity-50"
        >
          {uploadImage.isPending ? (
            <Loader2 size={28} className="animate-spin text-slate-500" />
          ) : (
            <CloudUpload size={30} className="text-slate-400" />
          )}

          <span className="text-sm font-medium">
            {uploadImage.isPending ? "Uploading..." : "Choose product images"}
          </span>

          <span className="text-xs text-slate-500">JPG, PNG, WEBP</span>
        </button>
      )}

      <p className="text-xs text-slate-500">
        {images.length} / {MAX_IMAGES} images uploaded
      </p>
    </div>
  );
}
