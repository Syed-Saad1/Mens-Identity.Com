"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";

export default function ProductConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  isPending = false,
  danger = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="product-dialog-title"
      aria-describedby="product-dialog-description"
      onCancel={(event) => {
        event.preventDefault();

        if (!isPending) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
    >
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
          danger ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
        }`}
      >
        <AlertTriangle size={24} />
      </div>

      <h2
        id="product-dialog-title"
        className="text-lg font-semibold text-slate-900"
      >
        {title}
      </h2>

      <p
        id="product-dialog-description"
        className="mt-2 text-sm leading-relaxed text-slate-500"
      >
        {description}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
            danger
              ? "bg-red-600 hover:bg-red-700"
              : "bg-slate-900 hover:bg-slate-800"
          }`}
        >
          {isPending ? "Processing..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
