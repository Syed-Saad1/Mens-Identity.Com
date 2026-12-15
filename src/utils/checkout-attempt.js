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
