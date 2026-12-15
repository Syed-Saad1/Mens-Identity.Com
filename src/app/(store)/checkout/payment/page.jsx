import PaymentSelectionClient from "@/components/checkout/PaymentSelectionClient";

export const metadata = {
  title: "Payment Selection | Product",
};

export default async function PaymentPage({ searchParams }) {
  const { addressId, paymentMethod } = await searchParams;

  return (
    <PaymentSelectionClient
      addressId={addressId}
      initialPaymentMethod={paymentMethod}
    />
  );
}
