"use client";
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useUpdateCustomerStatus } from "@/hooks/use-admin-customers";
import { getAllowedCustomerTransitions } from "@/constants/customer.constants";
import CustomerStatusBadge from "./CustomerStatusBadge";

const STATUS_LABELS = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  DEACTIVATED: "Deactivated",
};

const inputClassName = `
  min-h-[44px] w-full px-md py-sm
  bg-surface text-on-surface
  border border-outline-variant rounded
  text-body-md disabled:opacity-50
`;

export default function CustomerStatusManagement({ customer, adminId }) {
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [expectedStatus, setExpectedStatus] = useState(customer.status);

  const mutation = useUpdateCustomerStatus(adminId);

  const availableStatuses = getAllowedCustomerTransitions(customer.status);

  const isStale = expectedStatus !== customer.status;

  const canSubmit =
    !isStale &&
    availableStatuses.includes(status) &&
    reason.trim().length >= 5 &&
    confirmed &&
    !mutation.isPending;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit) return;

    try {
      await mutation.mutateAsync({
        customerId: customer.id,

        data: {
          status,
          expectedStatus,
          reason: reason.trim(),
        },
      });

      setExpectedStatus(status);
      setStatus("");
      setReason("");
      setConfirmed(false);
    } catch {
      
    }
  };

  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg flex flex-col gap-md"
    >
      <div className="flex justify-between items-center gap-sm">
        <h2 className="font-title text-title-md">Account Management</h2>

        <CustomerStatusBadge status={customer.status} />
      </div>

      <p className="text-body-sm text-on-surface-variant">
        Manage customer account access without deleting order history.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md">
            Change Account Status
          </span>

          <select
            value={status}
            disabled={mutation.isPending}
            onChange={(event) => {
              setStatus(event.target.value);
              setExpectedStatus(customer.status);
              setConfirmed(false);
              mutation.reset();
            }}
            className={inputClassName}
          >
            <option value="">Select new status</option>

            {availableStatuses.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>

        {status && (
          <>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md">Reason</span>

              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                disabled={mutation.isPending}
                required
                minLength={5}
                maxLength={500}
                rows={3}
                placeholder="Enter reason for changing account status"
                className={inputClassName}
              />
            </label>

            <div
              className="flex items-start gap-sm p-md
                rounded bg-warning-container
                text-on-warning-container"
            >
              <AlertTriangle size={20} className="shrink-0" />

              <p className="text-body-sm">
                Existing customer sessions will be revoked. Orders and payment
                history will remain unchanged.
              </p>
            </div>

            <label className="flex items-start gap-sm text-body-sm">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                disabled={mutation.isPending}
                className="mt-1 accent-primary"
              />
              I confirm this account status change.
            </label>
          </>
        )}

        {isStale && status && (
          <p role="alert" className="text-warning text-body-sm">
            Customer status has changed. Select the new status again before
            submitting.
          </p>
        )}

        {mutation.isError && (
          <p role="alert" className="text-error text-body-sm">
            {mutation.error?.response?.data?.error?.message ||
              mutation.error?.response?.data?.message ||
              "Unable to update customer status."}
          </p>
        )}

        {mutation.isSuccess && (
          <p role="status" className="text-success text-body-sm">
            Customer status updated successfully.
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="min-h-11 px-lg py-sm
              bg-primary text-on-primary rounded
              font-label text-label-md
              disabled:opacity-50
              disabled:cursor-not-allowed"
          >
            {mutation.isPending ? "Updating..." : "Update Account Status"}
          </button>
        </div>
      </form>
    </section>
  );
}
