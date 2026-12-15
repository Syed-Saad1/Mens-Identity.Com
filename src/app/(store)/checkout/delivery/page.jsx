import DeliveryDetailsClient from "@/components/checkout/DeliveryDetailsClient";

export const metadata = {
  title: "Delivery Details | Product",
};

export default async function DeliveryDetailsPage({ searchParams }) {
  const { addressId } = await searchParams;

  return <DeliveryDetailsClient initialAddressId={addressId} />;
}
