export const formatPrice = (price) => {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);
};

export const getProductPrice = (variants = []) => {
  const prices = variants
    .filter((variant) => variant.isActive)
    .map((variant) => variant.discountPrice ?? variant.price);

  if (!prices.length) return "—";

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  return min === max
    ? formatPrice(min)
    : `${formatPrice(min)} – ${formatPrice(max)}`;
};

export const getProductStock = (variants = []) => {
  return variants
    .filter((variant) => variant.isActive)
    .reduce((total, variant) => total + variant.stock, 0);
};

export const productStatusStyles = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  DRAFT: "bg-amber-50 text-amber-700",
  ARCHIVED: "bg-slate-100 text-slate-600",
};
