"use client";

import { useState } from "react";
import Link from "next/link";

import { ArrowLeft, Plus, Layers, Package, CheckCircle } from "lucide-react";

import { useProduct } from "../hooks/use-products";

import {
  useVariants,
  useCreateVariant,
  useUpdateVariant,
  useDeleteVariant,
} from "../hooks/use-variants";

import VariantForm from "../components/variant-form";
import VariantTable from "../components/variant-table";

export default function ProductVariantsScreen({ productId }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const productQuery = useProduct(productId);
  const variantsQuery = useVariants(productId);

  const createVariant = useCreateVariant();
  const updateVariant = useUpdateVariant();
  const deleteVariant = useDeleteVariant();

  const product = productQuery.data;
  const variants = variantsQuery.data ?? [];

  const isPending =
    createVariant.isPending ||
    updateVariant.isPending ||
    deleteVariant.isPending;

  const isArchived = product?.status === "ARCHIVED";

  const activeVariants = variants.filter((variant) => variant.isActive);

  const availableStock = activeVariants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );

  const stats = [
    {
      label: "Total Variants",
      value: variants.length,
      icon: Layers,
    },
    {
      label: "Active Variants",
      value: activeVariants.length,
      icon: CheckCircle,
    },
    {
      label: "Available Stock",
      value: availableStock,
      icon: Package,
    },
  ];

  const closeForm = () => {
    setShowForm(false);
    setSelectedVariant(null);
  };

  const handleCreate = () => {
    setSelectedVariant(null);
    setShowForm(true);
  };

  const handleEdit = (variant) => {
    setSelectedVariant(variant);
    setShowForm(true);
  };

  const handleSubmit = (data) => {
    if (selectedVariant) {
      updateVariant.mutate(
        {
          productId,
          variantId: selectedVariant.id,
          data,
        },
        {
          onSuccess: closeForm,
        },
      );

      return;
    }

    createVariant.mutate(
      {
        productId,
        data,
      },
      {
        onSuccess: closeForm,
      },
    );
  };

  const handleToggleStatus = (variant) => {
    if (variant.isActive) {
      const confirmed = window.confirm(`Deactivate "${variant.name}"?`);

      if (!confirmed) return;

      deleteVariant.mutate({
        productId,
        variantId: variant.id,
      });

      return;
    }

    updateVariant.mutate({
      productId,
      variantId: variant.id,
      data: {
        isActive: true,
      },
    });
  };

  if (productQuery.isPending || variantsQuery.isPending) {
    return (
      <div className="space-y-5 p-6">
        <div className="h-16 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (productQuery.isError || variantsQuery.isError || !product) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <h2 className="font-semibold text-red-600">
          Unable to load product variants
        </h2>

        <button
          onClick={() => {
            productQuery.refetch();
            variantsQuery.refetch();
          }}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Variants
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage variants for {product.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={isArchived || isPending || showForm}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white disabled:opacity-50"
        >
          <Plus size={18} />
          Add Variant
        </button>
      </div>

      {isArchived && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This product is archived. Variant management is disabled.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{label}</p>

              <div className="rounded-lg bg-slate-100 p-2">
                <Icon size={18} className="text-slate-600" />
              </div>
            </div>

            <p className="mt-3 text-3xl font-semibold text-slate-900">
              {value}
            </p>
          </div>
        ))}
      </div>

      {showForm && !isArchived && (
        <VariantForm
          key={selectedVariant?.id ?? "create"}
          initialData={selectedVariant}
          productImages={product.images}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isPending={isPending}
        />
      )}

      <VariantTable
        variants={variants}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        disabled={isArchived || isPending || showForm}
      />
    </div>
  );
}
