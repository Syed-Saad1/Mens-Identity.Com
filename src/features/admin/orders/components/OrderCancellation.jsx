"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";

import { useCancelOrder } from "@/hooks/use-admin-orders";

import {
  canCancelOrder,
  getOrderPayment,
  getMutationError,
  inputClassName,
  secondaryButtonClassName,
} from "../utils/order-management";

export default function OrderCancellation({
  order,
  adminId,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const mutation = useCancelOrder(adminId);
  const payment = getOrderPayment(order);

  if (!canCancelOrder(order)) return null;

  const isBusy = disabled || mutation.isPending;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isBusy || !confirmed || reason.trim().length < 5) {
      return;
    }

    try {
      await mutation.mutateAsync({
        orderId: order.id,
        data: {
          reason: reason.trim(),
        },
      });

      setIsOpen(false);
      setReason("");
      setConfirmed(false);
    } catch {
      // Error displayed below.
    }
  };

  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg flex flex-col gap-md"
    >
      <div className="flex justify-between items-center gap-sm">
        <h2 className="font-title text-title-md">Order Cancellation</h2>

        {!isOpen && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              mutation.reset();
              setIsOpen(true);
            }}
            className="px-md py-sm border border-error
              text-error rounded font-label text-label-md
              disabled:opacity-50"
          >
            Cancel Order
          </button>
        )}
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-md">
          <div
            className="flex items-start gap-sm p-md rounded
              bg-error-container text-on-error-container"
          >
            <AlertTriangle size={20} className="shrink-0" />

            <p className="text-body-sm">
              Cancelling this order will restore inventory and cancel the
              pending payment. This action cannot be undone.
            </p>
          </div>

          {payment?.method === "STRIPE" && (
            <p className="text-body-sm text-on-surface-variant">
              Stripe payment attempts must be verified as safely cancellable by
              the backend.
            </p>
          )}

          <label className="flex flex-col gap-xs">
            Cancellation Reason
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              minLength={5}
              maxLength={500}
              rows={3}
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
            I confirm that this order should be cancelled.
          </label>

          {mutation.isError && (
            <p role="alert" className="text-error text-body-sm">
              {getMutationError(mutation.error)}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-sm">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setIsOpen(false);
                setConfirmed(false);
              }}
              className={secondaryButtonClassName}
            >
              Close
            </button>

            <button
              type="submit"
              disabled={isBusy || !confirmed || reason.trim().length < 5}
              className="px-lg py-sm bg-error text-on-error
                rounded font-label text-label-md
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? "Cancelling..." : "Confirm Cancellation"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
