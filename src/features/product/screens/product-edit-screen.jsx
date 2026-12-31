"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { useProduct, useUpdateProduct } from "../hooks/use-products";

import ProductForm from "../components/product-form";
import { useCategories } from "@/features/category/hooks/use-category";
import PageHeading from "@/components/layout/PageHeading";
import { SkeletonForm } from "@/components/ui/skeleton";

export default function ProductEditScreen({ productId }) {
  const router = useRouter();

  const productQuery = useProduct(productId);

  const categoryQuery = useCategories({
    page: 1,
    limit: 100,
  });

  const updateProduct = useUpdateProduct();

  const product = productQuery.data;

  const categories = categoryQuery.data?.categories ?? [];

  const handleSubmit = (data) => {
    const payload = { ...data };

    if (payload.categoryId === product.categoryId) {
      delete payload.categoryId;
    }

    updateProduct.mutate(
      {
        id: productId,
        data: payload,
      },
      {
        onSuccess: () => {
          router.push("/admin/products");
        },
      },
    );
  };

  if (productQuery.isPending || categoryQuery.isPending) {
    return <SkeletonForm fields={7} label="Loading product editor" />;
  }

  if (productQuery.isError || categoryQuery.isError || !product) {
    return (
      <div className="space-y-3 p-6">
        <p>Unable to load product information.</p>

        <button
          onClick={() => {
            productQuery.refetch();
            categoryQuery.refetch();
          }}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Try again
        </button>

        <Link href="/admin/products" className="ml-3 text-sm underline">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading eyebrow="Admin / Catalog" title="Edit Product" description={`Update ${product.name}`} action={<Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant px-4 text-sm font-semibold text-primary hover:bg-surface-container-low"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>} />

      <ProductForm
        key={product.id}
        mode="edit"
        initialData={product}
        categories={categories}
        onSubmit={handleSubmit}
        isPending={updateProduct.isPending}
      />
    </section>
  );
}
