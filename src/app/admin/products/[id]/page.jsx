import ProductDetailScreen from "@/features/product/screens/product-detail-screen";

export const metadata = {
  title: "Product Details | Admin",
};

export default async function ProductDetailPage({ params }) {
  const { id } = await params;

  return <ProductDetailScreen productId={id} />;
}
