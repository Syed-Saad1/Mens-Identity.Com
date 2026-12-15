"use client";

import Image from "next/image";
import { useState } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900 disabled:opacity-50";

export default function VariantForm({
  initialData,
  productImages = [],
  onSubmit,
  onCancel,
  isPending = false,
}) {
  const isEdit = Boolean(initialData);
  const [originalInventory] = useState(() => ({
    stock: initialData?.stock ?? 0,
    stockVersion: initialData?.stockVersion,
  }));
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    sku: initialData?.sku ?? "",
    color: initialData?.color ?? "",
    size: initialData?.size ?? "",
    image: initialData?.image ?? "",
    price: initialData?.price ?? "",
    discountPrice: initialData?.discountPrice ?? "",
    stock: initialData?.stock ?? 0,
    isActive: initialData?.isActive ?? true,
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const price = Number(form.price);
    const stock = Number(form.stock);

    const discountPrice =
      form.discountPrice === "" ? null : Number(form.discountPrice);

    if (!form.name.trim() || !form.sku.trim()) {
      return setError("Variant name and SKU are required.");
    }

    if (!Number.isInteger(price) || price <= 0) {
      return setError("Enter a valid price.");
    }

    if (
      form.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 2147483647
    ) {
      return setError("Enter a valid stock quantity.");
    }
    if (
      discountPrice !== null &&
      (!Number.isInteger(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= price)
    ) {
      return setError("Discount price must be lower than the original price.");
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      price,
      discountPrice,
      isActive: form.isActive,
    };

    if (!isEdit) {
      payload.stock = stock;
    } else if (stock !== originalInventory.stock) {
      if (
        !Number.isInteger(originalInventory.stockVersion) ||
        originalInventory.stockVersion < 0
      ) {
        return setError(
          "Inventory version is missing. Refresh and reopen the form.",
        );
      }

      payload.stock = stock;

      payload.expectedStockVersion = originalInventory.stockVersion;
    }

    for (const field of ["color", "size", "image"]) {
      const value = form[field].trim();

      if (value) {
        payload[field] = value;
      } else if (isEdit) {
        payload[field] = null;
      }
    }

    onSubmit(payload);
  };

  const fields = [
    {
      name: "name",
      label: "Variant Name",
      placeholder: "Black - Large",
      required: true,
    },
    {
      name: "sku",
      label: "SKU",
      placeholder: "WH-BLK-L",
      required: true,
    },
    {
      name: "color",
      label: "Color",
      placeholder: "Black",
    },
    {
      name: "size",
      label: "Size",
      placeholder: "Large",
    },
    {
      name: "price",
      label: "Price (PKR)",
      type: "number",
      min: 1,
      required: true,
    },
    {
      name: "discountPrice",
      label: "Discount Price (PKR)",
      type: "number",
      min: 1,
    },
    {
      name: "stock",
      label: "Stock Quantity",
      type: "number",
      min: 0,
      required: true,
    },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">
        {isEdit ? "Edit Variant" : "Create Variant"}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Manage variant information, pricing and inventory.
      </p>

      <fieldset disabled={isPending} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.name} className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">
                {field.label}
                {field.required && " *"}
              </span>

              <input
                name={field.name}
                type={field.type ?? "text"}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.required}
                min={field.min}
                step={field.type === "number" ? 1 : undefined}
                className={inputClass}
              />
            </label>
          ))}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Variant Image</p>

          <div className="flex flex-wrap gap-3">
            {[
              ...new Set([
                ...productImages,
                ...(form.image ? [form.image] : []),
              ]),
            ].map((image) => (
              <button
                key={image}
                type="button"
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    image,
                  }))
                }
                className={`overflow-hidden rounded-lg border-2 ${
                  form.image === image ? "border-slate-900" : "border-slate-200"
                }`}
              >
                <Image
                  height={80}
                  width={80}
                  src={image}
                  alt="Variant image option"
                  className="h-20 w-20 object-cover"
                />
              </button>
            ))}
          </div>

          {form.image && (
            <button
              type="button"
              onClick={() =>
                setForm((previous) => ({
                  ...previous,
                  image: "",
                }))
              }
              className="text-sm text-red-600"
            >
              Remove selected image
            </button>
          )}
        </div>

        <label className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleChange}
            className="h-4 w-4"
          />

          <div>
            <p className="text-sm font-medium">Active Variant</p>
            <p className="text-xs text-slate-500">
              Enable this variant for sale when the product is published.
            </p>
          </div>
        </label>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3 border-t pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-slate-900 px-5 py-2 text-sm text-white disabled:opacity-50"
        >
          {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Variant"}
        </button>
      </div>
    </form>
  );
}
