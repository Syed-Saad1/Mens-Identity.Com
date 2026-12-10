import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";

export default async function AdminLayout({ children }) {
  await requirePageRole(ROLES.ADMIN);

  return (
    <div className="min-h-dvh bg-background text-on-surface">{children}</div>
  );
}
