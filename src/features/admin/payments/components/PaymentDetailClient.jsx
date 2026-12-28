"use client";

import Link from "next/link";

import { ArrowLeft, LoaderCircle, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminPayment } from "@/hooks/use-admin-payments";
import PageHeading from "@/components/layout/PageHeading";

import PaymentInformation from "./PaymentInformation";
import PaymentOrderInformation from "./PaymentOrderInformation";
import PaymentAttempts from "./PaymentAttempts";

export default function PaymentDetailClient({ paymentId }) {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) {
    return <LoadingMessage />;
  }

  if (isError || user?.role !== "ADMIN") {
    return <PageMessage message="Unable to access payment details." />;
  }

  if (!/^[a-f\d]{24}$/i.test(paymentId)) {
    return <PageMessage message="Invalid payment ID." />;
  }

  return (
    <PaymentDetailContent
      key={`${user.id}-${paymentId}`}
      adminId={user.id}
      paymentId={paymentId}
    />
  );
}

function PaymentDetailContent({ adminId, paymentId }) {
  const {
    data: payment,
    isPending,
    isError,
    isFetching,
    error,
    refetch,
  } = useAdminPayment(adminId, paymentId);

  if (isPending) {
    return <LoadingMessage />;
  }

  if (isError || !payment) {
    const status = error?.response?.status;

    return (
      <PageMessage
        message={
          status === 404
            ? "Payment not found."
            : status === 401 || status === 403
              ? "Unable to access payment details."
              : "Failed to load payment details."
        }
        onRetry={[401, 403, 404].includes(status) ? undefined : () => refetch()}
        isFetching={isFetching}
      />
    );
  }

  return (
    <div className="min-w-0">
      <PageHeading
        eyebrow={`Admin / Payments / ${payment.order?.orderNumber ?? payment.id}`}
        title="Payment Details"
        action={<>
          <button
            type="button"
            disabled={isFetching}
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to Payments
          </Link>
        </>}
      />

      <div className="mt-lg flex flex-col gap-lg">
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          <PaymentInformation payment={payment} />

          <PaymentOrderInformation payment={payment} />
        </div>

        {payment.method === "STRIPE" && (
          <PaymentAttempts attempts={payment.attempts ?? []} />
        )}
      </div>
    </div>
  );
}

function LoadingMessage() {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-20">
      <LoaderCircle className="size-6 animate-spin text-primary" />

      <span className="text-sm text-slate-500">Loading payment details...</span>
    </div>
  );
}

function PageMessage({ message, onRetry, isFetching = false }) {
  return (
    <div className="p-6">
      <div
        role="alert"
        className="rounded-lg border border-slate-200 bg-white p-8 text-center"
      >
        <p className="font-semibold text-primary">{message}</p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/admin/payments"
            className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium"
          >
            Back to Payments
          </Link>

          {onRetry && (
            <button
              type="button"
              disabled={isFetching}
              onClick={onRetry}
              className="rounded-md bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
