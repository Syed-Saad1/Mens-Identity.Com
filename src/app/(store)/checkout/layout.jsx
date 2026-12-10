import { requireCheckoutCustomer } from "@/utils/auth/page-guard";

export default async function CheckoutLayout({ children }) {
  await requireCheckoutCustomer();

  return children;
}
