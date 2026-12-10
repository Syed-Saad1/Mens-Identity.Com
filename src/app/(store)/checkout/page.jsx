import { requireCheckoutCustomer } from "@/utils/auth/page-guard";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const { user } = await requireCheckoutCustomer();

  return (
    <main className="mx-auto max-w-7xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">Checkout — Delivery Details</h1>

      <p className="text-sm text-on-surface-variant">Welcome, {user.name}</p>

      <p>Customer authenticated successfully.</p>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>
    </main>
  );
}
