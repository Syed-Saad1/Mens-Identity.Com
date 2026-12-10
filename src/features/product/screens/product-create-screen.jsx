"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, Loader2 } from "lucide-react";

import { useCreateProduct } from "../hooks/use-products";

import ProductForm from "../components/product-form";
import { useCategories } from "@/features/category/hooks/use-category";

export default function ProductCreateScreen() {
  const router = useRouter();

  const createProduct = useCreateProduct();

  const {
    data: categoryData,
    isPending,
    isError,
    refetch,
  } = useCategories({
    page: 1,
    limit: 100,
  });

  const categories = categoryData?.categories ?? [];

  const handleSubmit = (data) => {
    createProduct.mutate(data, {
      onSuccess: (response) => {
        router.push(`/admin/products/${response.data.id}/variants`);
      },
    });
  };

  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-3 p-6">
        <p>Unable to load categories.</p>

        <button
          onClick={() => refetch()}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Product</h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a new product to your catalog.
        </p>
      </div>

      <ProductForm
        mode="create"
        categories={categories}
        onSubmit={handleSubmit}
        isPending={createProduct.isPending}
      />
    </section>
  );
}
