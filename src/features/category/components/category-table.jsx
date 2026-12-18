"use client";

import Link from "next/link";
import { ImageIcon, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";

export function CategoryTable({ categories, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-162.5 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
          <tr>
            <th className="px-5 py-4 font-medium">Category</th>
            <th className="px-5 py-4 font-medium">Products</th>
            <th className="px-5 py-4 font-medium">Status</th>
            <th className="px-5 py-4 font-medium">Created</th>
            <th className="px-5 py-4 text-right font-medium">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {categories.map((category) => (
            <tr key={category.id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                    {category.image ? (
                      <Image
                        height={200}
                        width={100}
                        src={category.image}
                        alt={category.name}
                        loading="lazy"
                        className="object-cover"
                      />
                    ) : (
                      <ImageIcon size={20} className="text-slate-400" />
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">
                      {category.name}
                    </p>
                    <p className="text-xs text-slate-500">{category.slug}</p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4">{category._count?.products ?? 0}</td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    category.isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {category.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td className="px-5 py-4 text-slate-500">
                {new Date(category.createdAt).toLocaleDateString("en-GB", {
                  timeZone: "Asia/Karachi",
                })}
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
                    aria-label={`Edit ${category.name}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <Pencil size={16} />
                  </Link>

                  <button
                    type="button"
                    aria-label={`Delete ${category.name}`}
                    onClick={() => onDelete(category)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
