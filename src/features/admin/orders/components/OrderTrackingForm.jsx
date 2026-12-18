"use client";

import { useState } from "react";

import { useUpdateOrderTracking } from "@/hooks/use-admin-orders";

import {
  canUpdateTracking,
  getMutationError,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "../utils/order-management";

export default function OrderTrackingForm({
  order,
  adminId,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [reason, setReason] = useState("");

  const mutation = useUpdateOrderTracking(adminId);

  if (!canUpdateTracking(order)) return null;

  const isBusy = disabled || mutation.isPending;

  const openForm = () => {
    mutation.reset();
    setCourierName(order.courierName ?? "");
    setTrackingNumber(order.trackingNumber ?? "");
    setReason("");
    setIsOpen(true);
  };

  const hasChanges =
    courierName.trim() !== (order.courierName ?? "") ||
    trackingNumber.trim() !== (order.trackingNumber ?? "");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      isBusy ||
      !hasChanges ||
      courierName.trim().length < 2 ||
      trackingNumber.trim().length < 3 ||
      reason.trim().length < 5
    ) {
      return;
    }

    try {
      await mutation.mutateAsync({
        orderId: order.id,
        data: {
          courierName: courierName.trim(),
          trackingNumber: trackingNumber.trim(),
          reason: reason.trim(),
        },
      });

      setIsOpen(false);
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
        <h2 className="font-title text-title-md">Tracking Information</h2>

        {!isOpen && (
          <button
            type="button"
            disabled={isBusy}
            onClick={openForm}
            className={secondaryButtonClassName}
          >
            Correct Tracking
          </button>
        )}
      </div>

      {mutation.isSuccess && !isOpen && (
        <p role="status" className="text-success text-body-sm">
          Tracking information updated successfully.
        </p>
      )}

      {isOpen && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-md">
          <label className="flex flex-col gap-xs">
            Courier Partner
            <input
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              required
              minLength={2}
              maxLength={100}
              disabled={isBusy}
              className={inputClassName}
            />
          </label>

          <label className="flex flex-col gap-xs">
            Tracking Number
            <input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              required
              minLength={3}
              maxLength={100}
              disabled={isBusy}
              className={inputClassName}
            />
          </label>

          <label className="flex flex-col gap-xs">
            Correction Reason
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

          {mutation.isError && (
            <p role="alert" className="text-error text-body-sm">
              {getMutationError(mutation.error)}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-sm">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setIsOpen(false)}
              className={secondaryButtonClassName}
            >
              Close
            </button>

            <button
              type="submit"
              disabled={isBusy || !hasChanges}
              className={primaryButtonClassName}
            >
              {mutation.isPending ? "Saving..." : "Save Tracking"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
