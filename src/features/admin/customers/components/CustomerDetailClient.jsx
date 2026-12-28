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
import PageHeading from "@/components/layout/PageHeading";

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
      <PageHeading
        eyebrow={`Admin / Customers / ${customer.name}`}
        title={<>{customer.name}<span className="ml-2 inline-flex flex-wrap gap-2 align-middle"><CustomerVerificationBadge verified={customer.isEmailVerified} detailed /><CustomerStatusBadge status={customer.status} /></span></>}
        action={<Link href="/admin/customers" className={backButtonClassName}>Back to Customers</Link>}
      />

      <div
        aria-busy={isFetching}
        className="mt-lg flex flex-col gap-lg"
      >
        <CustomerProfile customer={customer} />

        <CustomerStatusManagement customer={customer} adminId={adminId} />

        <CustomerOrderHistory adminId={adminId} customerId={customerId} />
      </div>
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
