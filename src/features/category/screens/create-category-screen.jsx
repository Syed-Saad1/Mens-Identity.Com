"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CategoryForm } from "../components/category-form";
import { useCreateCategory } from "../hooks/use-category";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeading from "@/components/layout/PageHeading";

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
    <section className="flex flex-col gap-6">
      <PageHeading eyebrow="Admin / Catalog" title="Create Category" description="Add a new category to your product catalog." action={<Link href="/admin/categories" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant px-4 text-sm font-semibold text-primary hover:bg-surface-container-low"><ArrowLeft size={16} />Back to Categories</Link>} />

      <CategoryForm
        mode="create"
        onSubmit={handleSubmit}
        isPending={createCategory.isPending}
      />
    </section>
  );
}
