"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import CustomerStatusBadge from "./CustomerStatusBadge";
import CustomerStatusManagement from "./CustomerStatusManagement";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useAdminCustomer } from "@/hooks/use-admin-customers";
import CustomerVerificationBadge from "./CustomerVerificationBadge";
import CustomerProfile from "./CustomerProfile";
import CustomerOrderHistory from "./CustomerOrderHistory";

const backButtonClassName = `
  px-md py-sm min-h-[40px] inline-flex items-center
  rounded border border-outline-variant bg-surface
  text-on-surface font-label text-label-md
  hover:bg-background
`;

function LoadingState() {
  return (
    <div
      role="status"
      className="flex items-center justify-center
        gap-sm py-2xl text-on-surface-variant"
    >
      <LoaderCircle size={20} className="animate-spin" />
      Loading customer...
    </div>
  );
}

function CustomerDetailContent({ adminId, customerId }) {
  const {
    data: customer,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAdminCustomer(adminId, customerId);

  if (isPending) return <LoadingState />;

  if (isError || !customer) {
    return (
      <div className="p-xl flex flex-col items-start gap-md">
        <p role="alert" className="text-error">
          Unable to load customer details.
        </p>

        <div className="flex flex-wrap gap-sm">
          <button
            type="button"
            disabled={isFetching}
            onClick={() => refetch()}
            className="px-md py-sm bg-primary text-on-primary
              rounded disabled:opacity-50"
          >
            Try Again
          </button>

          <Link href="/admin/customers" className={backButtonClassName}>
            Back to Customers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-w-0">
      <header
        className="bg-surface border-b border-outline-variant
          px-md lg:px-xl py-md flex flex-wrap
          items-center justify-between gap-md"
      >
        <div className="min-w-0">
          <p className="font-label text-label-sm text-on-surface-variant">
            Admin / Customers / {customer.name}
          </p>

          <div className="flex flex-wrap items-center gap-sm">
            <h1 className="font-headline text-headline-md text-on-surface">
              {customer.name}
            </h1>

            <CustomerVerificationBadge
              verified={customer.isEmailVerified}
              detailed
            />
            <CustomerStatusBadge status={customer.status} />
          </div>
        </div>

        <Link href="/admin/customers" className={backButtonClassName}>
          Back to Customers
        </Link>
      </header>

      <main
        aria-busy={isFetching}
        className="flex-1 p-md lg:p-xl flex flex-col gap-lg"
      >
        <CustomerProfile customer={customer} />

        <CustomerStatusManagement customer={customer} adminId={adminId} />

        <CustomerOrderHistory adminId={adminId} customerId={customerId} />
      </main>
    </div>
  );
}

export default function CustomerDetailClient({ customerId }) {
  const { data: user, isPending, isError } = useCurrentUser();

  if (isPending) return <LoadingState />;

  if (isError || !user?.id || user.role !== "ADMIN") {
    return (
      <p className="p-xl text-error">Unable to access customer details.</p>
    );
  }

  if (typeof customerId !== "string" || !/^[a-f\d]{24}$/i.test(customerId)) {
    return (
      <div className="p-xl flex flex-col items-start gap-md">
        <p className="text-error">Invalid customer ID.</p>

        <Link href="/admin/customers" className={backButtonClassName}>
          Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <CustomerDetailContent
      key={`${user.id}-${customerId}`}
      adminId={user.id}
      customerId={customerId}
    />
  );
}
