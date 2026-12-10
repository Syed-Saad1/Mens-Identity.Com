import ProductVariantsScreen from "@/features/product/screens/product-variants-screen";

export const metadata = {
  title: "Product Variants | Admin",
};

export default async function ProductVariantsPage({ params }) {
  const { id } = await params;

  return <ProductVariantsScreen productId={id} />;
}
