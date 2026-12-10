"use client";

import { Search } from "lucide-react";

export function CategoryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search categories"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 outline-none focus:border-orange-500"
        />
      </div>

      <select
        aria-label="Filter category status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm"
      >
        <option value="all">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>
  );
}
