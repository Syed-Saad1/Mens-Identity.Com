"use client";

import { Search } from "lucide-react";

export default function ProductFilters({
  search,
  status,
  categoryId,
  categories = [],
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onReset,
}) {
  const inputClass =
    "h-10 rounded-lg border border-slate-200 " +
    "bg-white px-3 text-sm outline-none " +
    "focus:ring-2 focus:ring-slate-300";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-60 flex-1">
        <Search size={17} className="absolute left-3 top-3 text-slate-400" />

        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products or SKU..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`${inputClass} w-full pl-10`}
        />
      </div>

      <select
        aria-label="Filter by category"
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
        className={inputClass}
      >
        <option value="">All categories</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className={inputClass}
      >
        <option value="">All statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="DRAFT">Draft</option>
        <option value="ARCHIVED">Archived</option>
      </select>

      <button
        type="button"
        onClick={onReset}
        className="px-3 py-2 text-sm text-slate-500 hover:text-slate-900"
      >
        Reset filters
      </button>
    </div>
  );
}
