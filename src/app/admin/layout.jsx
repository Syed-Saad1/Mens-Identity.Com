import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { LogoutButton } from "@/components/ui/logout-button";

export default async function AdminLayout({ children }) {
  await requirePageRole(ROLES.ADMIN);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-on-surface lg:flex-row">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between border-b border-outline-variant bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold tracking-tight text-on-surface">
              Admin workspace
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant px-3 text-xs font-semibold text-primary transition-colors hover:bg-background"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span className="hidden sm:inline">View storefront</span>
              <span className="sm:hidden">Store</span>
            </Link>
            <LogoutButton className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-white px-3 text-xs font-semibold text-primary transition-colors hover:bg-background focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50" />
          </div>
        </header>
        <main className="admin-frame">{children}</main>
      </div>
    </div>
  );
}
