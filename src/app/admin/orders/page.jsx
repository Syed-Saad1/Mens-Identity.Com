import OrderListClient from "@/features/admin/orders/components/OrderListClient";

export const metadata = {
  title: "Order Management",
  description: "Manage customer orders and payments",
};

export default function AdminOrdersPage() {
  return <OrderListClient />;
}
