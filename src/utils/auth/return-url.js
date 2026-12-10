const ALLOWED_RETURN_URLS = new Set([
  "/checkout",
  "/cart",
  "/account",
  "/account/orders",
]);

export function getSafeReturnUrl(value) {
  if (typeof value !== "string") {
    return null;
  }

  if (!ALLOWED_RETURN_URLS.has(value)) {
    return null;
  }

  return value;
}

export function buildAuthUrl(path, returnTo) {
  const safeReturnTo = getSafeReturnUrl(returnTo);

  if (!safeReturnTo) {
    return path;
  }

  const params = new URLSearchParams({
    returnTo: safeReturnTo,
  });

  return `${path}?${params.toString()}`;
}
