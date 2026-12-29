const WISHLIST_KEY = "mens-identity:wishlist:v1";
const WISHLIST_EVENT = "mens-identity:wishlist-change";
let wishlistSnapshot;

export function readWishlist() {
  if (typeof window === "undefined") return [];
  if (wishlistSnapshot) return wishlistSnapshot;

  try {
    const stored = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) ?? "[]");
    wishlistSnapshot = Array.isArray(stored)
      ? stored.filter((item) => item && typeof item.productId === "string")
      : [];
    return wishlistSnapshot;
  } catch {
    wishlistSnapshot = [];
    return wishlistSnapshot;
  }
}

function writeWishlist(items) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
    wishlistSnapshot = items;
  } catch {
    return;
  }

  window.dispatchEvent(new Event(WISHLIST_EVENT));
}

export function saveWishlistProduct(product, variant) {
  const productId = product?.id;
  if (!productId || !product?.slug) return;

  const image = variant?.image || product.images?.[0] || null;
  const item = {
    productId,
    slug: product.slug,
    name: product.name,
    image,
    variantId: variant?.id ?? null,
    variantName: variant?.name ?? null,
    color: variant?.color ?? null,
    size: variant?.size ?? null,
    savedAt: Date.now(),
  };

  const current = readWishlist();
  writeWishlist([...current.filter((saved) => saved.productId !== productId), item]);
}

export function removeWishlistProduct(productId) {
  writeWishlist(readWishlist().filter((item) => item.productId !== productId));
}

export function getWishlistEventName() {
  return WISHLIST_EVENT;
}

export function invalidateWishlistSnapshot() {
  wishlistSnapshot = undefined;
}
