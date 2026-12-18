"use client";

import { useState } from "react";

import { useCollectCodPayment } from "@/hooks/use-admin-orders";

import {
  canCollectCodPayment,
  formatPrice,
  getMutationError,
  inputClassName,
  primaryButtonClassName,
} from "../utils/order-management";

export default function OrderCodCollection({
  order,
  adminId,
  disabled = false,
}) {
  const [transactionRef, setTransactionRef] = useState("");
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const mutation = useCollectCodPayment(adminId);

  if (!canCollectCodPayment(order)) return null;

  const isBusy = disabled || mutation.isPending;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isBusy || !confirmed) return;

    try {
      await mutation.mutateAsync({
        orderId: order.id,
        data: {
          collectedAmount: order.totalAmount,

          ...(transactionRef.trim() && {
            transactionRef: transactionRef.trim(),
          }),

          ...(note.trim() && {
            note: note.trim(),
          }),
        },
      });

      setConfirmed(false);
      setTransactionRef("");
      setNote("");
    } catch {
      // Error displayed below.
    }
  };

  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg flex flex-col gap-md"
    >
      <h2 className="font-title text-title-md">COD Payment Collection</h2>

      <div className="bg-background rounded p-md">
        <p className="text-body-sm text-on-surface-variant">
          Amount to Collect
        </p>

        <p className="font-headline text-headline-md tabular-nums">
          {formatPrice(order.totalAmount)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-md">
        <label className="flex flex-col gap-xs">
          Transaction Reference (Optional)
          <input
            value={transactionRef}
            onChange={(e) => setTransactionRef(e.target.value)}
            maxLength={150}
            disabled={isBusy}
            placeholder="Courier payment reference"
            className={inputClassName}
          />
        </label>

        <label className="flex flex-col gap-xs">
          Collection Note (Optional)
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={2}
            disabled={isBusy}
            className={inputClassName}
          />
        </label>

        <label className="flex items-start gap-sm text-body-sm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            disabled={isBusy}
            className="mt-1 accent-primary"
          />
          I confirm that the full COD amount has been collected from the
          customer.
        </label>

        {mutation.isError && (
          <p role="alert" className="text-error text-body-sm">
            {getMutationError(mutation.error)}
          </p>
        )}

        <button
          type="submit"
          disabled={isBusy || !confirmed}
          className={primaryButtonClassName}
        >
          {mutation.isPending
            ? "Recording Payment..."
            : "Confirm COD Collection"}
        </button>
      </form>
    </section>
  );
}
