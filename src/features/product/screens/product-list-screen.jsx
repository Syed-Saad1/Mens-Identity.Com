"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Package, AlertCircle, Loader2 } from "lucide-react";
import { useProducts } from "../hooks/use-products";
import ProductFilters from "../components/product-filters";
import ProductTable from "../components/product-table";
import ProductPagination from "../components/product-pagination";
import { useCategories } from "@/features/category/hooks/use-category";

export default function ProductListScreen() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);

  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const { data, isPending, isFetching, isError, error, refetch } = useProducts({
    page,
    limit,
    search: debouncedSearch || undefined,
    status: status || undefined,
    categoryId: categoryId || undefined,
  });

  const { data: categoryResponse } = useCategories();

  const categories = categoryResponse?.categories ?? [];
  const products = data?.products ?? [];
  const pagination = data?.pagination;
  if (pagination && !isFetching && page > Math.max(1, pagination.totalPages)) {
    setPage(Math.max(1, pagination.totalPages));
  }
  const handleReset = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setCategoryId("");
    setPage(1);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Products
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your product catalog and inventory.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">All Products</h2>

            <span className="text-sm text-slate-500">
              {pagination?.total ?? 0} products
            </span>
          </div>

          <ProductFilters
            search={search}
            status={status}
            categoryId={categoryId}
            categories={categories}
            onSearchChange={setSearch}
            onStatusChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            onCategoryChange={(value) => {
              setCategoryId(value);
              setPage(1);
            }}
            onReset={handleReset}
          />

          {isFetching && !isPending && (
            <p
              role="status"
              className="flex items-center gap-2 text-xs text-slate-500"
            >
              <Loader2 size={14} className="animate-spin" />
              Updating products...
            </p>
          )}
        </div>

        {isPending ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="animate-spin text-slate-400" />

            <p className="text-sm text-slate-500">Loading products...</p>
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle size={30} className="text-red-500" />

            <h3 className="font-semibold">Unable to load products</h3>

            <p className="text-sm text-slate-500">
              {error?.response?.data?.message || "Something went wrong."}
            </p>

            <button
              onClick={() => refetch()}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <Package size={30} className="text-slate-400" />
            </div>

            <h3 className="font-semibold">No products found</h3>

            <p className="text-sm text-slate-500">
              Try changing your filters or add a new product.
            </p>

            <button
              onClick={handleReset}
              className="text-sm font-medium underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ProductTable products={products} />
        )}

        {!isPending && !isError && (
          <ProductPagination
            pagination={pagination}
            onPageChange={setPage}
            isFetching={isFetching}
          />
        )}
      </div>
    </section>
  );
}
