"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CategoryForm } from "../components/category-form";
import { CategorySkeleton } from "../components/category-skeleton";

import { useCategory, useUpdateCategory } from "../hooks/use-category";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeading from "@/components/layout/PageHeading";

export default function EditCategoryScreen({ id }) {
  const router = useRouter();

  const {
    data: category,
    isPending,
    isError,
    error,
    refetch,
  } = useCategory(id);

  const updateCategory = useUpdateCategory();

  function handleSubmit(data) {
    updateCategory.mutate(
      { id, data },
      {
        onSuccess: (response) => {
          toast.success(response?.message || "Category updated successfully");

          router.replace("/admin/categories");
        },

        onError: (error) => {
          toast.error(
            error.response?.data?.message || "Unable to update category",
          );
        },
      },
    );
  }

  if (isPending) {
    return <CategorySkeleton />;
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p>{error?.response?.data?.message || "Unable to load category"}</p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-medium text-orange-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading eyebrow="Admin / Catalog" title="Edit Category" description="Update your category information." action={<Link href="/admin/categories" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant px-4 text-sm font-semibold text-primary hover:bg-surface-container-low"><ArrowLeft size={16} />Back to Categories</Link>} />

      <CategoryForm
        key={category.id}
        mode="edit"
        initialData={category}
        onSubmit={handleSubmit}
        isPending={updateCategory.isPending}
      />
    </section>
  );
}
