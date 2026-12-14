"use client";

import { useState } from "react";
import Link from "next/link";

import { Loader2, Layers } from "lucide-react";

import ProductImageUpload from "./product-image-upload";

export default function ProductForm({
  initialData,
  categories = [],
  onSubmit,
  isPending = false,
  mode = "create",
}) {
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    brand: initialData?.brand ?? "",
    categoryId: initialData?.categoryId ?? "",
    images: initialData?.images ?? [],
    isFeatured: initialData?.isFeatured ?? false,
  });

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isPending || isUploading) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      images: form.images,
      isFeatured: form.isFeatured,
    };

    if (form.brand.trim()) {
      payload.brand = form.brand.trim();
    } else if (mode === "edit") {
      payload.brand = null;
    }

    if (mode === "create") {
      payload.variants = [];
    }

    onSubmit(payload);
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 " +
    "px-3 py-2.5 text-sm outline-none " +
    "focus:ring-2 focus:ring-slate-300";

  const cardClass =
    "space-y-5 rounded-xl border border-slate-200 " + "bg-white p-5 shadow-sm";

  const isDisabled = isPending || isUploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {                 }
        <div className="space-y-6 lg:col-span-2">
          <section className={cardClass}>
            <h2 className="font-semibold text-slate-900">
              General Information
            </h2>

            <div className="space-y-2">
              <label htmlFor="product-name" className="text-sm font-medium">
                Product name *
              </label>

              <input
                id="product-name"
                required
                minLength={2}
                maxLength={150}
                value={form.name}
                disabled={isPending}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter product name"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="product-description"
                className="text-sm font-medium"
              >
                Description *
              </label>

              <textarea
                id="product-description"
                required
                rows={6}
                maxLength={5000}
                value={form.description}
                disabled={isPending}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your product..."
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="product-brand" className="text-sm font-medium">
                Brand
              </label>

              <input
                id="product-brand"
                maxLength={100}
                value={form.brand}
                disabled={isPending}
                onChange={(e) => updateField("brand", e.target.value)}
                placeholder="Enter brand name"
                className={inputClass}
              />
            </div>
          </section>

          {                  }
          <section className={cardClass}>
            <ProductImageUpload
              images={form.images}
              disabled={isPending}
              onUploadingChange={setIsUploading}
              onChange={(images) => updateField("images", images)}
            />
          </section>
        </div>

        {                    }
        <div className="space-y-6">
          <section className={cardClass}>
            <h2 className="font-semibold text-slate-900">Organization</h2>

            <div className="space-y-2">
              <label htmlFor="product-category" className="text-sm font-medium">
                Category *
              </label>

              <select
                id="product-category"
                required
                disabled={isPending}
                value={form.categoryId}
                onChange={(e) => updateField("categoryId", e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>

                {categories
                  .filter(
                    (category) =>
                      category.isActive || category.id === form.categoryId,
                  )
                  .map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                      disabled={!category.isActive}
                    >
                      {category.name}
                      {!category.isActive ? " (Inactive)" : ""}
                    </option>
                  ))}
              </select>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  disabled={isPending}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                  className="mt-1 size-4 accent-slate-900"
                />

                <div>
                  <p className="text-sm font-medium">Featured product</p>

                  <p className="mt-1 text-xs text-slate-500">
                    Highlight this product in the catalog when published.
                  </p>
                </div>
              </label>
            </div>
          </section>

          {                         }
          <section className={cardClass}>
            <Layers size={24} className="text-slate-500" />

            <h2 className="font-semibold">Product Variants</h2>

            <p className="text-sm leading-relaxed text-slate-500">
              {mode === "create"
                ? "Save your product first, then configure its variants, prices and inventory."
                : "Manage product variants, pricing and inventory separately."}
            </p>

            {mode === "edit" && (
              <Link
                href={`/admin/products/${initialData.id}/variants`}
                className="inline-flex rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium"
              >
                Manage Variants
              </Link>
            )}
          </section>
        </div>
      </div>

      {                  }
      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
        <Link
          href="/admin/products"
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isDisabled}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}

          {isUploading
            ? "Uploading images..."
            : isPending
              ? "Saving..."
              : mode === "create"
                ? "Save as Draft"
                : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
