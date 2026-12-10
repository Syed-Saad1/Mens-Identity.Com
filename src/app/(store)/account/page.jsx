import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";
import { LogoutButton } from "@/components/ui/logout-button";

export const metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const { user } = await requirePageRole(ROLES.CUSTOMER);

  return (
    <>
      {" "}
      <main className="space-y-3 p-8">
        <h1 className="text-2xl font-semibold">My Account</h1>
        <p>Welcome, {user.name}</p>;<p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
      </main>{" "}
      <LogoutButton />
    </>
  );
}
