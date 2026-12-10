"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle } from "lucide-react";

import { useDeleteProduct } from "../hooks/use-products";
import ProductConfirmDialog from "./product-confirm-dialog";

export default function ProductDeleteSection({ product }) {
  const router = useRouter();

  const [showDialog, setShowDialog] = useState(false);

  const deleteProduct = useDeleteProduct();

  const handleDelete = () => {
    deleteProduct.mutate(product.id, {
      onSuccess: () => {
        setShowDialog(false);
        router.replace("/admin/products");
      },
    });
  };

  return (
    <section className="rounded-xl border border-red-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <AlertTriangle size={22} className="text-red-600" />

        <h2 className="text-lg font-semibold text-red-700">Danger Zone</h2>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Delete Product
          </h3>

          <p className="mt-1 max-w-lg text-sm text-slate-500">
            Remove this product from the catalog. Existing database records and
            order references will be preserved.
          </p>
        </div>

        <button
          type="button"
          disabled={deleteProduct.isPending}
          onClick={() => setShowDialog(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 size={17} />
          Delete Product
        </button>
      </div>

      <ProductConfirmDialog
        open={showDialog}
        title="Delete Product?"
        description={`Are you sure you want to delete "${product.name}"? It will be removed from the product catalog. This action cannot be undone through the current admin interface.`}
        confirmLabel="Delete Product"
        danger
        isPending={deleteProduct.isPending}
        onConfirm={handleDelete}
        onCancel={() => setShowDialog(false)}
      />
    </section>
  );
}
