import ProductDetailClient from "@/features/storefront/screens/product-detail-client";

export const metadata = {
  title: "Product Details",
};

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;

  return <ProductDetailClient slug={slug} />;
}
