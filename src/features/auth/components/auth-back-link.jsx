"use client";

import Link from "next/link";

import { usePathname, useSearchParams } from "next/navigation";

import { buildAuthUrl } from "@/utils/auth/return-url";

export function AuthBackLink() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const returnTo = searchParams.get("returnTo");

  const recoveryRoutes = [
    "/verify-email",
    "/forgot-password",
    "/reset-password",
  ];

  const backToLogin = recoveryRoutes.includes(pathname);

  return (
    <Link
      href={backToLogin ? buildAuthUrl("/login", returnTo) : "/"}
      className="text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary"
    >
      {backToLogin ? "Back to Login" : "Back to Store"}
    </Link>
  );
}
