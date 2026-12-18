import OrderDetailClient from "@/features/admin/orders/components/OrderDetailClient";

export const metadata = {
  title: "Order Details",
  description: "Manage customer order details and fulfillment",
};

export default async function AdminOrderDetailPage({ params }) {
  const { id } = await params;

  return <OrderDetailClient orderId={id} />;
}
