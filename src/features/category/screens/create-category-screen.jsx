"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CategoryForm } from "../components/category-form";
import { useCreateCategory } from "../hooks/use-category";

export default function CreateCategoryScreen() {
  const router = useRouter();
  const createCategory = useCreateCategory();

  function handleSubmit(data) {
    createCategory.mutate(data, {
      onSuccess: (response) => {
        toast.success(response?.message || "Category created successfully");

        router.replace("/admin/categories");
      },

      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Unable to create category",
        );
      },
    });
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Category</h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a new category to your product catalog.
        </p>
      </div>

      <CategoryForm
        mode="create"
        onSubmit={handleSubmit}
        isPending={createCategory.isPending}
      />
    </section>
  );
}
