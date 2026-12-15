import OrderDetailsClient from "@/components/orders/OrderDetailsClient";

export const metadata = {
  title: "Order Details | Product",
};

export default async function OrderDetailsPage({ params }) {
  const { id } = await params;

  return <OrderDetailsClient orderId={id} />;
}
