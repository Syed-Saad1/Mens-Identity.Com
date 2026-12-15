import OrderReviewClient from "@/components/checkout/OrderReviewClient";

export const metadata = {
  title: "Review Your Order | Product",
};

export default async function OrderReviewPage({ searchParams }) {
  const { addressId, paymentMethod } = await searchParams;

  return (
    <OrderReviewClient addressId={addressId} paymentMethod={paymentMethod} />
  );
}
