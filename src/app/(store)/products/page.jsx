import ProductListingScreen from "@/features/storefront/screens/product-listing-screen";

import { getInitialProductFilters } from "@/features/storefront/utils/product-filter.utils";

export const metadata = {
  title: "All Products",
  description: "Browse our collection of imported products.",
};

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;

  const initialFilters = getInitialProductFilters(params);

  return (
    <ProductListingScreen
      key={JSON.stringify(initialFilters)}
      initialFilters={initialFilters}
    />
  );
}
