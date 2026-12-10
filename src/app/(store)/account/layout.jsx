import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";
import { LogoutButton } from "@/components/ui/logout-button";

export default async function AccountLayout({ children }) {
  await requirePageRole(ROLES.CUSTOMER);
  return children;
}
