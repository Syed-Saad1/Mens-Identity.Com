"use client";
import Link from "next/link";
import { Package, Pencil, Layers } from "lucide-react";
import {
  getProductPrice,
  getProductStock,
  productStatusStyles,
} from "../utils/product-helpers";
import { Eye } from "lucide-react";
import { useState } from "react";
import { Trash2 } from "lucide-react";

import { useDeleteProduct } from "../hooks/use-products";
import ProductConfirmDialog from "./product-confirm-dialog";
import Image from "next/image";
export default function ProductTable({ products = [] }) {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const deleteProduct = useDeleteProduct();

  const handleDelete = () => {
    if (!selectedProduct) return;

    deleteProduct.mutate(selectedProduct.id, {
      onSuccess: () => {
        setSelectedProduct(null);
      },
    });
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-y border-slate-200 bg-slate-50 text-slate-500">
          <tr>
            {["Product", "Price", "Variants", "Stock", "Status", "Actions"].map(
              (heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-medium">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => {
            const stock = getProductStock(product.variants);

            return (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                      {product.images?.[0] ? (
                        <Image
                          height={22}
                          width={22}
                          src={product.images[0]}
                          alt={product.name}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <Package size={20} className="text-slate-400" />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {product.category?.name || "Uncategorized"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 font-medium">
                  {getProductPrice(product.variants)}
                </td>

                <td className="px-4 py-4">{product.variants?.length ?? 0}</td>

                <td className="px-4 py-4">
                  <span
                    className={
                      stock === 0
                        ? "font-medium text-red-600"
                        : stock <= 5
                          ? "font-medium text-amber-600"
                          : "text-slate-700"
                    }
                  >
                    {stock === 0 ? "Out of stock" : `${stock} units`}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      productStatusStyles[product.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {product.status}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    {" "}
                    <Link
                      href={`/admin/products/${product.id}`}
                      title="View product details"
                      aria-label={`View ${product.name}`}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                    >
                      <Eye size={18} />
                    </Link>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      aria-label={`Edit ${product.name}`}
                      title="Edit product"
                      className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100"
                    >
                      <Pencil size={15} />
                    </Link>{" "}
                    <Link
                      href={`/admin/products/${product.id}/variants`}
                      aria-label={`Manage variants of ${product.name}`}
                      title="Manage variants"
                      className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100"
                    >
                      <Layers size={15} />
                    </Link>
                    <button
                      type="button"
                      title="Delete product"
                      aria-label={`Delete ${product.name}`}
                      disabled={deleteProduct.isPending}
                      onClick={() => setSelectedProduct(product)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ProductConfirmDialog
        open={Boolean(selectedProduct)}
        title="Delete Product?"
        description={`Are you sure you want to delete "${selectedProduct?.name ?? ""}"? This product will be removed from the catalog.`}
        confirmLabel="Delete Product"
        danger
        isPending={deleteProduct.isPending}
        onConfirm={handleDelete}
        onCancel={() => setSelectedProduct(null)}
      />
    </div>
  );
}
