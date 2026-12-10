"use client";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Pencil,
  Package,
  Layers,
  Wallet,
  Star,
  AlertCircle,
} from "lucide-react";

import { useProduct } from "../hooks/use-products";

import {
  formatPrice,
  getProductStock,
  productStatusStyles,
} from "../utils/product-helpers";
import ProductStatusManager from "../components/product-status-manager";

import ProductDeleteSection from "../components/product-delete-section";
import ProductGallery from "../components/product-gallery";

const formatDate = (date) => {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

export default function ProductDetailScreen({ productId }) {
  const productQuery = useProduct(productId);

  const product = productQuery.data;

  if (productQuery.isPending) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-xl bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center">
        <AlertCircle size={36} className="mx-auto mb-4 text-red-500" />

        <h2 className="font-semibold text-slate-900">Unable to load product</h2>

        <p className="mt-2 text-sm text-slate-500">
          {productQuery.error?.response?.data?.message ??
            "The product may not exist or could not be retrieved."}
        </p>

        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/admin/products"
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Back to Products
          </Link>

          <button
            onClick={() => productQuery.refetch()}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const variants = product.variants ?? [];

  const activeVariants = variants.filter((variant) => variant.isActive);

  const prices = activeVariants.map(
    (variant) => variant.discountPrice ?? variant.price,
  );

  const startingPrice =
    prices.length > 0 ? formatPrice(Math.min(...prices)) : "—";

  const stats = [
    {
      label: "Starting Price",
      value: startingPrice,
      icon: Wallet,
    },
    {
      label: "Total Variants",
      value: variants.length,
      icon: Layers,
    },
    {
      label: "Available Stock",
      value: getProductStock(variants),
      icon: Package,
    },
  ];

  const information = [
    {
      label: "Product Name",
      value: product.name,
    },
    {
      label: "Brand",
      value: product.brand || "Not specified",
    },
    {
      label: "Category",
      value: product.category?.name || "—",
    },
    {
      label: "Slug",
      value: product.slug,
    },
    {
      label: "Product ID",
      value: product.id,
    },
    {
      label: "Created At",
      value: formatDate(product.createdAt),
    },
    {
      label: "Last Updated",
      value: formatDate(product.updatedAt),
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {product.name}
            </h1>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                productStatusStyles[product.status] ??
                "bg-slate-100 text-slate-600"
              }`}
            >
              {product.status}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            {product.category?.name ?? "Uncategorized"}
          </p>
        </div>

        <Link
          href={`/admin/products/${product.id}/edit`}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white"
        >
          <Pencil size={16} />
          Edit Product
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{label}</p>

              <div className="rounded-lg bg-slate-100 p-2">
                <Icon size={18} className="text-slate-600" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-semibold text-slate-900">
              {value}
            </p>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProductGallery
          key={product.id}
          images={product.images}
          productName={product.name}
        />

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Product Information
          </h2>

          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            {information.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm text-slate-500">{label}</dt>

                <dd className="mt-1 break-all text-sm font-medium text-slate-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-center gap-3 rounded-lg bg-slate-50 p-4">
            <Star
              size={20}
              className={
                product.isFeatured
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-400"
              }
            />

            <div>
              <p className="text-sm font-medium">Featured Product</p>

              <p className="text-xs text-slate-500">
                {product.isFeatured
                  ? "This product is marked as featured."
                  : "This product is not featured."}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Description</h2>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
          {product.description || "No description available."}
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Product Variants
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {activeVariants.length} active of {variants.length} total variants
            </p>
          </div>

          <Link
            href={`/admin/products/${product.id}/variants`}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
          >
            Manage Variants
            <ArrowRight size={16} />
          </Link>
        </div>

        {variants.length === 0 ? (
          <div className="p-10 text-center">
            <Package size={32} className="mx-auto mb-3 text-slate-400" />

            <p className="text-sm text-slate-500">
              No variants have been created for this product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "Variant",
                    "SKU",
                    "Price",
                    "Discount",
                    "Stock",
                    "Status",
                  ].map((heading) => (
                    <th key={heading} className="px-5 py-4 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {variants.map((variant) => (
                  <tr key={variant.id}>
                    <td className="px-5 py-4 font-medium">{variant.name}</td>

                    <td className="px-5 py-4 text-slate-500">{variant.sku}</td>

                    <td className="px-5 py-4">{formatPrice(variant.price)}</td>

                    <td className="px-5 py-4 text-emerald-600">
                      {variant.discountPrice != null
                        ? formatPrice(variant.discountPrice)
                        : "—"}
                    </td>

                    <td className="px-5 py-4">{variant.stock}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          variant.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {variant.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>{" "}
      <ProductStatusManager
        key={`${product.id}-${product.status}`}
        product={product}
      />
      <ProductDeleteSection product={product} />
    </div>
  );
}
