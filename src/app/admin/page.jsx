import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";
import { LogoutButton } from "@/components/ui/logout-button";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  const { user } = await requirePageRole(ROLES.ADMIN);

  return (
    <main className="space-y-3 p-8">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

      <p>Welcome, {user.name}</p>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>
      <LogoutButton />
    </main>
  );
}
