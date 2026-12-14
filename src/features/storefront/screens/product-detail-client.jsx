"use client";

import ProductDetailScreen from "./product-detail-screen";

export default function ProductDetailClient({ slug }) {
  return (
    <ProductDetailScreen slug={slug} userId={null} isAuthLoading={false} />
  );
}
