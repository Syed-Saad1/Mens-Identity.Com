function getStorageKey(userId) {
  return `product-checkout-attempt:${userId}`;
}

export function getCheckoutAttempt(userId) {
  const value = localStorage.getItem(getStorageKey(userId));

  return value ? JSON.parse(value) : null;
}

export function saveCheckoutAttempt(userId, payload) {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(payload));
}

export function clearCheckoutAttempt(userId) {
  localStorage.removeItem(getStorageKey(userId));
}

export function clearMatchingCheckoutAttempt(userId, orderId) {
  if (!userId || !orderId) return false;

  const attempt = getCheckoutAttempt(userId);

  if (attempt?.orderId !== orderId) {
    return false;
  }

  clearCheckoutAttempt(userId);

  return true;
}
