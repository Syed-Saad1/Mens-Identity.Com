import CustomerDetailClient from "@/features/admin/customers/components/CustomerDetailClient";

export const metadata = {
  title: "Customer Details",
  description: "View customer profile and order history",
};

export default async function AdminCustomerDetailPage({ params }) {
  const { id } = await params;

  return <CustomerDetailClient customerId={id} />;
}
