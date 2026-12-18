import {
  ORDER_STATUS_TRANSITIONS,
  CANCELLABLE_ORDER_STATUSES,
  FULFILLMENT_ORDER_STATUSES,
  TRACKING_REQUIRED_STATUSES,
} from "@/constants/order.constants";

export function getAllowedOrderTransitions(currentStatus) {
  return [...(ORDER_STATUS_TRANSITIONS[currentStatus] ?? [])];
}

export function canTransitionOrder(currentStatus, nextStatus) {
  return getAllowedOrderTransitions(currentStatus).includes(nextStatus);
}

export function canCancelOrder(currentStatus) {
  return CANCELLABLE_ORDER_STATUSES.includes(currentStatus);
}

export function requiresTracking(status) {
  return TRACKING_REQUIRED_STATUSES.includes(status);
}

export function canFulfillOrder(payment, nextStatus) {
  if (!FULFILLMENT_ORDER_STATUSES.includes(nextStatus)) {
    return false;
  }

  if (!payment) return false;

  switch (payment.method) {
    case "STRIPE":
    case "BANK_TRANSFER":
      return payment.status === "PAID";

    case "COD":
      if (nextStatus === "DELIVERED") {
        return payment.status === "PAID";
      }

      return ["PENDING", "PAID"].includes(payment.status);

    default:
      return false;
  }
}
