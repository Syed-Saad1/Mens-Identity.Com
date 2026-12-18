import PaymentDetailClient from "@/features/admin/payments/components/PaymentDetailClient";

export const metadata = {
  title: "Payment Details | Product Admin",
};

export default async function AdminPaymentDetailPage({ params }) {
  const { id } = await params;

  return <PaymentDetailClient paymentId={id} />;
}
