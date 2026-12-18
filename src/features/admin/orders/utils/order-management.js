export const STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const getOrderPayment = (order) =>
  order.payments?.length === 1 ? order.payments[0] : null;

export const hasValidPayment = (order) => {
  const payment = getOrderPayment(order);

  return Boolean(
    payment &&
    payment.amount === order.totalAmount &&
    payment.currency === order.currency,
  );
};

export const getAvailableStatuses = (order) => {
  const payment = getOrderPayment(order);

  if (!hasValidPayment(order) || order.inventoryRestoredAt) {
    return [];
  }

  const supportedStatuses = [
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ];

  return (order.allowedTransitions ?? []).filter((status) => {
    if (!supportedStatuses.includes(status)) {
      return false;
    }

    if (payment.method === "COD") {
      if (status === "DELIVERED") {
        return payment.status === "PAID";
      }

      return ["PENDING", "PAID"].includes(payment.status);
    }

    return (
      ["STRIPE", "BANK_TRANSFER"].includes(payment.method) &&
      payment.status === "PAID"
    );
  });
};

export const canUpdateTracking = (order) =>
  !order.inventoryRestoredAt &&
  ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(order.status);

export const canCancelOrder = (order) => {
  const payment = getOrderPayment(order);

  if (
    !hasValidPayment(order) ||
    order.inventoryRestoredAt ||
    !order.allowedTransitions?.includes("CANCELLED")
  ) {
    return false;
  }

  if (payment.method === "COD") {
    return payment.status === "PENDING";
  }

  if (payment.method === "STRIPE") {
    return ["PENDING", "FAILED"].includes(payment.status);
  }

  return false;
};

export const canCollectCodPayment = (order) => {
  const payment = getOrderPayment(order);

  return (
    hasValidPayment(order) &&
    !order.inventoryRestoredAt &&
    order.status === "OUT_FOR_DELIVERY" &&
    payment?.method === "COD" &&
    payment.status === "PENDING" &&
    Boolean(order.courierName?.trim()) &&
    Boolean(order.trackingNumber?.trim())
  );
};

export const formatPrice = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-PK")}`;

export const getMutationError = (error) => {
  const response = error?.response?.data;

  return (
    response?.error?.message ||
    response?.message ||
    "Unable to complete the request. Refresh and try again."
  );
};

export const inputClassName = `
  min-h-[44px] w-full px-md py-sm bg-surface
  text-on-surface border border-outline-variant
  rounded text-body-md
  focus:outline-none focus:ring-2 focus:ring-primary/20
  disabled:opacity-50
`;

export const primaryButtonClassName = `
  min-h-[44px] px-lg py-sm bg-primary text-on-primary
  rounded font-label text-label-md
  disabled:opacity-50 disabled:cursor-not-allowed
`;

export const secondaryButtonClassName = `
  min-h-[40px] px-md py-sm bg-surface text-on-surface
  border border-outline-variant rounded
  font-label text-label-md hover:bg-background
  disabled:opacity-50 disabled:cursor-not-allowed
`;
