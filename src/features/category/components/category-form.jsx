"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { categoryFormSchema } from "../schemas/category.schema";
import { CategoryImageUpload } from "./category-image-upload";

const inputClass =
  "w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500";

export function CategoryForm({
  initialData,
  onSubmit,
  isPending,
  mode = "create",
}) {
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categoryFormSchema),

    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      image: initialData?.image ?? null,
      isActive: initialData?.isActive ?? true,
    },
  });

  const busy = isPending || isUploading;

  function submitForm(values) {
    if (busy) return;

    const payload = {
      ...values,
      description: values.description || (mode === "edit" ? null : undefined),
    };

    if (mode === "create" && !payload.image) {
      delete payload.image;
    }

    return onSubmit(payload);
  }

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold">Category Information</h2>

      <fieldset disabled={isPending} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="category-name" className="text-sm font-medium">
            Category Name *
          </label>

          <input
            id="category-name"
            {...register("name")}
            placeholder="e.g. Electronics"
            className={inputClass}
          />

          {errors.name && (
            <p className="text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="category-description" className="text-sm font-medium">
            Description
          </label>

          <textarea
            id="category-description"
            {...register("description")}
            rows={4}
            placeholder="Enter category description..."
            className={inputClass}
          />

          {errors.description && (
            <p className="text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Category Image</p>

          <Controller
            name="image"
            control={control}
            render={({ field }) => (
              <CategoryImageUpload
                value={field.value}
                onChange={field.onChange}
                onUploading={setIsUploading}
                disabled={isPending}
              />
            )}
          />

          {errors.image && (
            <p className="text-xs text-red-600">{errors.image.message}</p>
          )}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
          <div>
            <p className="text-sm font-medium">Active Category</p>

            <p className="text-xs text-slate-500">Visible in the storefront</p>
          </div>

          <input
            type="checkbox"
            {...register("isActive")}
            className="size-5 accent-orange-500"
          />
        </label>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        {!busy && (
          <Link
            href="/admin/categories"
            className="rounded-lg border border-slate-200 px-5 py-3 text-sm"
          >
            Cancel
          </Link>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {isUploading
            ? "Uploading..."
            : isPending
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes"
                : "Create Category"}
        </button>
      </div>
    </form>
  );
}
