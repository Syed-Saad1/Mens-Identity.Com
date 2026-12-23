import CustomerListClient from "@/features/admin/customers/components/CustomerListClient";

export const metadata = {
  title: "Customer Directory",
  description: "View and manage registered customers",
};

export default function AdminCustomersPage() {
  return <CustomerListClient />;
}
