import OrderConfirmationClient from "@/components/checkout/OrderConfirmationClient";

export const metadata = {
  title: "Order Status | Men’s Identity",
};

export default async function OrderSuccessPage({ searchParams }) {
  const { orderId } = await searchParams;

  return <OrderConfirmationClient orderId={orderId} />;
}
