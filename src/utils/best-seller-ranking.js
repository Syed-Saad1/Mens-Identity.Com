import "server-only";

export function rankBestSellingProducts(soldVariants, variants, limit) {
  const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

  const productMap = new Map();

  for (const row of soldVariants) {
    const variant = variantMap.get(row.variantId);

    const product = variant?.product;

    const key = variant?.productId
      ? `product:${variant.productId}`
      : `variant:${row.variantId}`;

    const existing = productMap.get(key) ?? {
      productId: variant?.productId ?? null,

      productName: product?.name ?? row.productName,

      categoryName: product?.category?.name ?? "Unknown Category",

      unitsSold: 0,

      revenue: 0,
    };

    existing.unitsSold += row._sum.quantity ?? 0;

    existing.revenue += row._sum.totalPrice ?? 0;

    productMap.set(key, existing);
  }

  const ranked = Array.from(productMap.values()).sort(
    (a, b) =>
      b.unitsSold - a.unitsSold ||
      b.revenue - a.revenue ||
      a.productName.localeCompare(b.productName),
  );

  return limit === undefined ? ranked : ranked.slice(0, limit);
}
