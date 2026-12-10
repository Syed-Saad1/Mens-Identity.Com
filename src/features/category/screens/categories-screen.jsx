"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Layers, Plus } from "lucide-react";
import { toast } from "sonner";

import { useCategories, useDeleteCategory } from "../hooks/use-category";

import { CategoryFilters } from "../components/category-filters";
import { CategoryTable } from "../components/category-table";
import { CategoryPagination } from "../components/category-pagination";
import { CategorySkeleton } from "../components/category-skeleton";
import { CategoryDeleteDialog } from "../components/category-delete-dialog";

export default function CategoriesScreen() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  const { data, isPending, isError, isFetching, refetch } = useCategories({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
  });

  const deleteMutation = useDeleteCategory();

  const categories = data?.categories ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages;

  if (totalPages !== undefined && page > Math.max(totalPages, 1)) {
    setPage(Math.max(totalPages, 1));
  }
  function handleDelete() {
    if (!selectedCategory || deleteMutation.isPending) return;

    deleteMutation.mutate(selectedCategory.id, {
      onSuccess: (response) => {
        toast.success(response?.message || "Category deleted successfully");

        setSelectedCategory(null);
      },

      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Unable to delete category",
        );
      },
    });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Categories</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and organize your product categories.
          </p>
        </div>

        <Link
          href="/admin/categories/create"
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white"
        >
          <Plus size={18} />
          Add Category
        </Link>
      </div>

      <CategoryFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {isPending ? (
        <CategorySkeleton />
      ) : isError ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p>Unable to load categories.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm font-medium text-orange-600"
          >
            Try again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
          <Layers size={40} className="mx-auto text-slate-300" />

          <h3 className="mt-4 font-semibold">No categories found</h3>

          <p className="mt-1 text-sm text-slate-500">
            Try different filters or create a new category.
          </p>
        </div>
      ) : (
        <CategoryTable categories={categories} onDelete={setSelectedCategory} />
      )}

      {!isError && pagination && (
        <CategoryPagination
          pagination={pagination}
          onPageChange={setPage}
          isFetching={isFetching}
        />
      )}

      <CategoryDeleteDialog
        category={selectedCategory}
        isPending={deleteMutation.isPending}
        onClose={() => setSelectedCategory(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
}
