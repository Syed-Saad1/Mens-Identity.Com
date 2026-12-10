"use client";

import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";

export function CategoryDeleteDialog({
  category,
  isPending,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (category && !dialog.open) {
      dialog.showModal();
    } else if (!category && dialog.open) {
      dialog.close();
    }
  }, [category]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-category-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!isPending) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/40"
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <Trash2 size={22} />
      </div>

      <h2 id="delete-category-title" className="text-lg font-semibold">
        Delete category?
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        This will permanently delete {category?.name}. Categories containing
        products cannot be deleted.
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={onConfirm}
          className="rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white disabled:opacity-50"
        >
          {isPending ? "Deleting..." : "Delete Category"}
        </button>
      </div>
    </dialog>
  );
}
