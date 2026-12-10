"use client";

import { useRef } from "react";
import { ImagePlus, X, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { useUploadCategoryImage } from "../hooks/use-category";
import Image from "next/image";

export function CategoryImageUpload({
  value,
  onChange,
  onUploading,
  disabled,
}) {
  const inputRef = useRef(null);
  const upload = useUploadCategoryImage();

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPEG, PNG and WebP images are allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image cannot exceed 2 MB");
      return;
    }

    onUploading(true);

    try {
      const response = await upload.mutateAsync(file);

      onChange(response.data.url);

      toast.success("Image uploaded successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Image upload failed");
    } finally {
      onUploading(false);
    }
  }

  const busy = upload.isPending || disabled;

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={busy}
        className="hidden"
      />

      {value ? (
        <div className="relative w-fit">
          <Image
            height={40}
            width={40}
            src={value}
            alt="Category preview"
            className="size-40 rounded-xl border border-slate-200 object-cover"
          />

          <button
            type="button"
            aria-label="Remove category image"
            disabled={busy}
            onClick={() => onChange(null)}
            className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 py-10 hover:border-orange-400 disabled:opacity-50"
        >
          {upload.isPending ? (
            <LoaderCircle size={28} className="animate-spin text-orange-500" />
          ) : (
            <ImagePlus size={28} className="text-slate-400" />
          )}

          <span className="text-sm font-medium">
            {upload.isPending ? "Uploading image..." : "Click to upload image"}
          </span>

          <span className="text-xs text-slate-500">
            JPEG, PNG or WebP — Maximum 2 MB
          </span>
        </button>
      )}

      {value && (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="text-sm font-medium text-orange-600"
        >
          {upload.isPending ? "Uploading..." : "Replace image"}
        </button>
      )}
    </div>
  );
}
