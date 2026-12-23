import { requirePageRole } from "@/utils/auth/page-guard";
import { ROLES } from "@/constants/roles";

export default async function AccountLayout({ children }) {
  await requirePageRole(ROLES.CUSTOMER);

  return children;
}
