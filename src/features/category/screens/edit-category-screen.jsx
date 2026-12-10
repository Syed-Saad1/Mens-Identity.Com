"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CategoryForm } from "../components/category-form";
import { CategorySkeleton } from "../components/category-skeleton";

import { useCategory, useUpdateCategory } from "../hooks/use-category";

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
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Category</h1>

        <p className="mt-1 text-sm text-slate-500">
          Update your category information.
        </p>
      </div>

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
