import ProductListScreen from "@/features/product/screens/product-list-screen";

export const metadata = {
  title: "Products | Admin Dashboard",
  description: "Manage products and inventory",
};

export default function ProductsPage() {
  return <ProductListScreen />;
}
