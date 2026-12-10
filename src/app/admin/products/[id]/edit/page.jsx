import ProductEditScreen from "@/features/product/screens/product-edit-screen";

export const metadata = {
  title: "Edit Product | Admin Dashboard",
};

export default async function EditProductPage({ params }) {
  const { id } = await params;

  return <ProductEditScreen productId={id} />;
}
