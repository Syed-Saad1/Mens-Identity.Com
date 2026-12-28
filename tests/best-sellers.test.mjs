import assert from "node:assert/strict";
import test from "node:test";

import { rankBestSellingProducts } from "../src/utils/best-seller-ranking.js";
import { selectPublicBestSellers } from "../src/utils/public-best-seller.js";
import { buildPublicProductPipeline } from "../src/utils/public-product-pipeline.js";

const image = "https://res.cloudinary.com/example/image/upload/shirt.jpg";

function catalogProduct(id, overrides = {}) {
  return {
    id,
    slug: `shirt-${id}`,
    name: `Shirt ${id}`,
    category: { name: "Shirts", slug: "shirts" },
    images: [image],
    displayVariantId: `${id}-variant`,
    matchedStock: 3,
    variants: [
      {
        id: `${id}-variant`,
        sku: `SKU-${id}`,
        price: 1500,
        discountPrice: 1200,
        stock: 3,
      },
    ],
    ...overrides,
  };
}

test("admin ranking combines variants and preserves historical rows and tie breaks", () => {
  const sold = [
    { variantId: "a-1", productName: "Old A", _sum: { quantity: 2, totalPrice: 200 } },
    { variantId: "a-2", productName: "Old A", _sum: { quantity: 1, totalPrice: 100 } },
    { variantId: "b-1", productName: "Old B", _sum: { quantity: 3, totalPrice: 250 } },
    { variantId: "missing", productName: "Historical", _sum: { quantity: 1, totalPrice: 50 } },
  ];
  const variants = [
    { id: "a-1", productId: "a", product: { name: "Alpha", category: { name: "Tees" } } },
    { id: "a-2", productId: "a", product: { name: "Alpha", category: { name: "Tees" } } },
    { id: "b-1", productId: "b", product: { name: "Beta", category: { name: "Tees" } } },
  ];

  assert.deepEqual(rankBestSellingProducts(sold, variants, 10), [
    { productId: "a", productName: "Alpha", categoryName: "Tees", unitsSold: 3, revenue: 300 },
    { productId: "b", productName: "Beta", categoryName: "Tees", unitsSold: 3, revenue: 250 },
    { productId: null, productName: "Historical", categoryName: "Unknown Category", unitsSold: 1, revenue: 50 },
  ]);
  assert.equal(rankBestSellingProducts(sold, variants, 2).length, 2);
  assert.equal(rankBestSellingProducts([], []).length, 0);
});

test("public selection skips unresolved, absent, unavailable, and imageless records before taking four", () => {
  const ranked = ["missing", "deleted", "inactive", "unavailable", "imageless", "a", "b", "c", "d", "e"]
    .map((productId) => ({ productId }));
  ranked.unshift({ productId: null });

  // Deleted and inactive records are absent because the catalog hydration query excludes them.
  const catalog = [
    catalogProduct("unavailable", { matchedStock: 0 }),
    catalogProduct("imageless", { images: [], variants: [{ id: "imageless-variant", price: 100, stock: 3 }] }),
    catalogProduct("a"), catalogProduct("b"), catalogProduct("c"),
    catalogProduct("d"), catalogProduct("e"),
  ];

  const selected = selectPublicBestSellers(ranked, catalog);
  assert.deepEqual(selected.map((product) => product.id), ["a", "b", "c", "d"]);
  assert.deepEqual(selected[0], {
    id: "a", slug: "shirt-a", name: "Shirt a",
    category: { name: "Shirts", slug: "shirts" },
    image, variantId: "a-variant", sku: "SKU-a", price: 1200,
    originalPrice: 1500, discountPercentage: 20, stock: 3, currency: "PKR",
  });
  assert.equal("unitsSold" in selected[0], false);
  assert.equal("revenue" in selected[0], false);
});

test("public selection uses live variant data and handles empty or short lists", () => {
  const product = catalogProduct("a", {
    images: [],
    matchedStock: 2,
    variants: [{ id: "a-variant", sku: "NEW", image, price: 2500, discountPrice: null, stock: 2 }],
  });

  assert.deepEqual(selectPublicBestSellers([], [product]), []);
  assert.deepEqual(selectPublicBestSellers([{ productId: "a" }], [product]), [
    {
      id: "a", slug: "shirt-a", name: "Shirt a",
      category: { name: "Shirts", slug: "shirts" },
      image, variantId: "a-variant", sku: "NEW", price: 2500,
      originalPrice: 2500, discountPercentage: 0, stock: 2, currency: "PKR",
    },
  ]);
  assert.deepEqual(selectPublicBestSellers([{ productId: "a" }], []), []);
});

test("catalog hydration limits IDs and applies public visibility and stock rules", () => {
  const id = "507f1f77bcf86cd799439011";
  const pipeline = buildPublicProductPipeline({ productIds: [id], inStock: true, limit: 4 });

  assert.deepEqual(pipeline[0], {
    $match: { status: "ACTIVE", deletedAt: null, _id: { $in: [{ $oid: id }] } },
  });
  assert.deepEqual(pipeline[3], { $match: { "category.isActive": true } });
  assert.deepEqual(pipeline[5].$set.variants.$filter.cond, {
    $eq: ["$$variant.isActive", true],
  });
  assert.deepEqual(pipeline[7].$set.matchingVariants.$filter.cond.$and, [
    { $eq: ["$$variant.isActive", true] },
    { $gt: ["$$variant.stock", 0] },
  ]);
  assert.deepEqual(pipeline[8], { $match: { "matchingVariants.0": { $exists: true } } });
});
