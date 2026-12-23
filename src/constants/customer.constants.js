export const CUSTOMER_STATUS_TRANSITIONS = {
  ACTIVE: ["SUSPENDED", "DEACTIVATED"],

  SUSPENDED: ["ACTIVE", "DEACTIVATED"],

  DEACTIVATED: ["ACTIVE"],
};

export const getAllowedCustomerTransitions = (status) =>
  CUSTOMER_STATUS_TRANSITIONS[status] ?? [];

export const canTransitionCustomerStatus = (currentStatus, nextStatus) =>
  getAllowedCustomerTransitions(currentStatus).includes(nextStatus);
