import "server-only";

import { paymentRepository } from "@/repositories/payment.repository";
import { ApiError } from "@/utils/api/api-error";

function formatAdminPaymentResponse(payment) {
  return {
    id: payment.id,
    orderId: payment.orderId,

    method: payment.method,
    status: payment.status,

    amount: payment.amount,
    currency: payment.currency,

    transactionRef: payment.transactionRef ?? null,

    paidAt: payment.paidAt ?? null,
    verifiedAt: payment.verifiedAt ?? null,
    refundedAt: payment.refundedAt ?? null,

    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,

    order: payment.order ?? null,
  };
}

async function attachCustomers(payments) {
  const userIds = [
    ...new Set(
      payments.map((payment) => payment.order?.userId).filter(Boolean),
    ),
  ];

  const customers = userIds.length
    ? await paymentRepository.findCustomersByIds(userIds)
    : [];

  const customerMap = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  return payments.map((payment) => ({
    ...payment,

    order: payment.order
      ? {
          ...payment.order,
          user: customerMap.get(payment.order.userId) ?? null,
        }
      : null,
  }));
}

export const adminPaymentService = {
  async getPayments(query) {
    const { page, limit, method, status } = query;

    const skip = (page - 1) * limit;

    const filters = {
      method,
      status,
    };

    const [payments, total] = await Promise.all([
      paymentRepository.findMany({
        ...filters,
        skip,
        take: limit,
      }),

      paymentRepository.count(filters),
    ]);

    const enrichedPayments = await attachCustomers(payments);

    return {
      payments: enrichedPayments.map(formatAdminPaymentResponse),

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getPaymentById(id) {
    const payment = await paymentRepository.findAdminDetailById(id);

    if (!payment) {
      throw new ApiError({
        statusCode: 404,
        code: "PAYMENT_NOT_FOUND",
        message: "Payment not found",
      });
    }

    const [enrichedPayment] = await attachCustomers([payment]);

    return {
      ...formatAdminPaymentResponse(enrichedPayment),

      rejectionReason: payment.rejectionReason ?? null,

      verifiedById: payment.verifiedById ?? null,

      attempts: payment.attempts ?? [],
    };
  },
};
