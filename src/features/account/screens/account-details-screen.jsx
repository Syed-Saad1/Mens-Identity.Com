"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

import AccountOrderLayout from "@/components/orders/AccountOrderLayout";
import CustomerOrderGuard from "@/components/orders/CustomerOrderGuard";

export default function AccountDetailsScreen() {
  return (
    <CustomerOrderGuard redirectPath="/account">
      {(user) => <AccountDetailsContent user={user} />}
    </CustomerOrderGuard>
  );
}

function AccountDetailsContent({ user }) {
  const name = user.name ?? "";
  const email = user.email ?? "";
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase())
    .join("");

  return (
    <div className="bg-surface text-on-surface">
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em]">My Account</h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">Men’s Identity</Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span aria-current="page">My Account</span>
          </nav>
        </div>
      </header>

      <AccountOrderLayout activeSection="account">
        <section aria-labelledby="account-details-title" className="flex min-w-0 flex-col items-start gap-5">
          <h2 id="account-details-title" className="text-base font-semibold">Account Details</h2>

          <div aria-label={`${name || "Account"} initials`} className="flex size-12 items-center justify-center rounded-full bg-info-container text-sm font-medium text-info">
            {initials || "—"}
          </div>

          <dl className="flex w-full max-w-80 flex-col gap-4">
            <ReadOnlyDetail label="Full name" value={name} />
            <ReadOnlyDetail label="Email" value={email} type="email" />
          </dl>
          <p className="max-w-80 text-xs leading-5 text-on-surface-variant">
            Name and email are currently read-only.
          </p>
        </section>
      </AccountOrderLayout>
    </div>
  );
}

function ReadOnlyDetail({ label, value, type = "text" }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs font-medium leading-5 text-on-surface-variant">{label}</dt>
      <dd>
        <input
          aria-label={label}
          type={type}
          value={value}
          readOnly
          className="min-h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-on-surface read-only:bg-surface-container-low"
        />
      </dd>
    </div>
  );
}
