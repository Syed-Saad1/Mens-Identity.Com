"use client";

import { Pencil, Ban, RotateCcw, Package } from "lucide-react";
import { formatPrice } from "../utils/product-helpers";
import Image from "next/image";

export default function VariantTable({
  variants = [],
  onEdit,
  onToggleStatus,
  disabled = false,
}) {
  if (variants.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-white p-12 text-center">
        <Package className="mx-auto mb-3 text-slate-400" size={36} />

        <h3 className="font-semibold text-slate-900">No variants created</h3>

        <p className="mt-1 text-sm text-slate-500">
          Add your first variant to manage pricing and inventory.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-500">
          <tr>
            {[
              "Variant",
              "SKU",
              "Price",
              "Discount Price",
              "Stock",
              "Status",
              "Actions",
            ].map((heading) => (
              <th key={heading} className="px-5 py-4 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {variants.map((variant) => (
            <tr key={variant.id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  {variant.image ? (
                    <Image
                      height={11}
                      width={11}
                      src={variant.image}
                      alt={variant.name}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
                      <Package size={18} className="text-slate-400" />
                    </div>
                  )}

                  <div>
                    <p className="font-medium text-slate-900">{variant.name}</p>

                    <p className="text-xs text-slate-500">
                      {[variant.color, variant.size]
                        .filter(Boolean)
                        .join(" / ") || "Default"}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-slate-600">{variant.sku}</td>

              <td className="px-5 py-4">{formatPrice(variant.price)}</td>

              <td className="px-5 py-4 text-emerald-700">
                {variant.discountPrice != null
                  ? formatPrice(variant.discountPrice)
                  : "—"}
              </td>

              <td className="px-5 py-4">
                <span
                  className={
                    variant.stock === 0
                      ? "font-medium text-red-600"
                      : "text-slate-700"
                  }
                >
                  {variant.stock === 0 ? "Out of stock" : variant.stock}
                </span>
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    variant.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {variant.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="Edit variant"
                    aria-label={`Edit ${variant.name}`}
                    disabled={disabled}
                    onClick={() => onEdit(variant)}
                    className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    title={
                      variant.isActive
                        ? "Deactivate variant"
                        : "Activate variant"
                    }
                    aria-label={
                      variant.isActive
                        ? `Deactivate ${variant.name}`
                        : `Activate ${variant.name}`
                    }
                    disabled={disabled}
                    onClick={() => onToggleStatus(variant)}
                    className={`rounded-lg p-2 disabled:opacity-40 ${
                      variant.isActive
                        ? "text-red-600 hover:bg-red-50"
                        : "text-emerald-600 hover:bg-emerald-50"
                    }`}
                  >
                    {variant.isActive ? (
                      <Ban size={16} />
                    ) : (
                      <RotateCcw size={16} />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
