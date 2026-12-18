"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import { useUpdateOrderStatus } from "@/hooks/use-admin-orders";

import {
  STATUS_LABELS,
  getAvailableStatuses,
  getOrderPayment,
  getMutationError,
  inputClassName,
  primaryButtonClassName,
} from "../utils/order-management";

export default function OrderFulfillment({ order, adminId, disabled = false }) {
  const [status, setStatus] = useState("");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const mutation = useUpdateOrderStatus(adminId);

  const availableStatuses = getAvailableStatuses(order);
  const payment = getOrderPayment(order);

  const isShipping = status === "SHIPPED";
  const isBusy = disabled || mutation.isPending;

  const canSubmit =
    availableStatuses.includes(status) &&
    (!isShipping ||
      (courierName.trim().length >= 2 && trackingNumber.trim().length >= 3));

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit || isBusy) return;

    setMessage("");

    const data = {
      status,

      ...(note.trim() && {
        note: note.trim(),
      }),

      ...(isShipping && {
        courierName: courierName.trim(),
        trackingNumber: trackingNumber.trim(),
      }),
    };

    try {
      await mutation.mutateAsync({
        orderId: order.id,
        data,
      });

      setStatus("");
      setCourierName("");
      setTrackingNumber("");
      setNote("");
      setMessage("Order status updated successfully.");
    } catch {
      // Error displayed using mutation.error.
    }
  };

  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg flex flex-col gap-md"
    >
      <h2 className="font-title text-title-md text-on-surface">
        Fulfillment & Courier Dispatch
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-md">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">Order Status</span>

            <select
              value={status}
              disabled={isBusy || !availableStatuses.length}
              onChange={(event) => {
                setStatus(event.target.value);
                setMessage("");
                mutation.reset();
              }}
              className={inputClassName}
            >
              <option value="">{STATUS_LABELS[order.status]}</option>

              {availableStatuses.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">Courier Partner</span>

            <input
              value={isShipping ? courierName : (order.courierName ?? "")}
              onChange={(event) => setCourierName(event.target.value)}
              readOnly={!isShipping}
              disabled={isBusy}
              required={isShipping}
              minLength={2}
              maxLength={100}
              placeholder="e.g. Leopards, TCS"
              className={inputClassName}
            />
          </label>
        </div>

        <div
          className="grid grid-cols-1
            sm:grid-cols-[1fr_auto] gap-md items-end"
        >
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">Tracking Number</span>

            <input
              value={isShipping ? trackingNumber : (order.trackingNumber ?? "")}
              onChange={(event) => setTrackingNumber(event.target.value)}
              readOnly={!isShipping}
              disabled={isBusy}
              required={isShipping}
              minLength={3}
              maxLength={100}
              placeholder="Enter tracking number"
              className={`${inputClassName} font-mono`}
            />
          </label>

          <button
            type="submit"
            disabled={!canSubmit || isBusy}
            className={primaryButtonClassName}
          >
            {mutation.isPending ? (
              <LoaderCircle size={18} className="animate-spin mx-auto" />
            ) : (
              "Update Status"
            )}
          </button>
        </div>

        {status && (
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">Note (Optional)</span>

            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              disabled={isBusy}
              maxLength={500}
              rows={2}
              className={inputClassName}
            />
          </label>
        )}

        {order.status === "OUT_FOR_DELIVERY" &&
          payment?.method === "COD" &&
          payment.status === "PENDING" && (
            <p
              className="bg-warning-container
                text-on-warning-container p-sm rounded
                text-body-sm"
            >
              Collect COD payment before marking this order as delivered.
            </p>
          )}

        {!availableStatuses.length &&
          order.status === "PENDING" &&
          payment?.method === "STRIPE" &&
          payment.status !== "PAID" && (
            <p className="text-body-sm text-on-surface-variant">
              Waiting for successful Stripe payment.
            </p>
          )}

        {mutation.isError && (
          <p role="alert" className="text-body-sm text-error">
            {getMutationError(mutation.error)}
          </p>
        )}

        {message && (
          <p role="status" className="text-body-sm text-success">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
