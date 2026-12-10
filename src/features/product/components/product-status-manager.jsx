"use client";

import { useState } from "react";
import { FileText, CheckCircle, Archive } from "lucide-react";

import { useUpdateProductStatus } from "../hooks/use-products";
import ProductConfirmDialog from "./product-confirm-dialog";

const statusOptions = [
  {
    value: "DRAFT",
    label: "Draft",
    description: "Keep the product unpublished.",
    icon: FileText,
  },
  {
    value: "ACTIVE",
    label: "Active",
    description: "Publish the product to the storefront.",
    icon: CheckCircle,
  },
  {
    value: "ARCHIVED",
    label: "Archived",
    description: "Remove the product from the storefront.",
    icon: Archive,
  },
];

export default function ProductStatusManager({ product }) {
  const [selectedStatus, setSelectedStatus] = useState(product.status);

  const [showDialog, setShowDialog] = useState(false);

  const updateStatus = useUpdateProductStatus();

  const handleConfirm = () => {
    updateStatus.mutate(
      {
        id: product.id,
        status: selectedStatus,
      },
      {
        onSuccess: () => {
          setShowDialog(false);
        },
        onError: () => {
          setShowDialog(false);
        },
      },
    );
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">Product Status</h2>

      <p className="mt-1 text-sm text-slate-500">
        Manage product visibility and publishing status.
      </p>

      <fieldset disabled={updateStatus.isPending} className="mt-5 space-y-3">
        {statusOptions.map(({ value, label, description, icon: Icon }) => (
          <label
            key={value}
            className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors ${
              selectedStatus === value
                ? "border-slate-900 bg-slate-50"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <input
              type="radio"
              name={`product-status-${product.id}`}
              value={value}
              checked={selectedStatus === value}
              onChange={() => setSelectedStatus(value)}
              className="h-4 w-4 accent-slate-900"
            />

            <div className="rounded-lg bg-slate-100 p-3">
              <Icon size={20} className="text-slate-600" />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">{label}</p>

              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>

            {product.status === value && (
              <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
                Current
              </span>
            )}
          </label>
        ))}
      </fieldset>

      <div className="mt-5 flex justify-end border-t pt-5">
        <button
          type="button"
          disabled={selectedStatus === product.status || updateStatus.isPending}
          onClick={() => setShowDialog(true)}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateStatus.isPending ? "Updating..." : "Update Status"}
        </button>
      </div>

      <ProductConfirmDialog
        open={showDialog}
        title="Change Product Status"
        description={`Are you sure you want to change "${product.name}" from ${product.status} to ${selectedStatus}?`}
        confirmLabel="Update Status"
        isPending={updateStatus.isPending}
        onConfirm={handleConfirm}
        onCancel={() => setShowDialog(false)}
      />
    </section>
  );
}
