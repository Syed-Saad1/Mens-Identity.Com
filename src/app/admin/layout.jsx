import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";

import AdminSidebar from "@/features/admin/components/AdminSidebar";

export default async function AdminLayout({ children }) {
  await requirePageRole(ROLES.ADMIN);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-on-surface lg:flex-row">
      <AdminSidebar />

      <div className="min-w-0 flex-1 p-4">{children}</div>
    </div>
  );
}
