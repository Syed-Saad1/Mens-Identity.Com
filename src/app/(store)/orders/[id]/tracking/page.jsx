import OrderTrackingClient from "@/components/orders/OrderTrackingClient";

export const metadata = {
  title: "Track Order | Product",
};

export default async function OrderTrackingPage({ params }) {
  const { id } = await params;

  return <OrderTrackingClient orderId={id} />;
}
