import { NextResponse } from "next/server";

import { paymentService } from "@/services/payment.service";
import { paymentSynchronizationService } from "@/services/payment-synchronization.service";
import { createCheckoutSessionSchema } from "@/validators/payment.validation";
import { orderIdSchema } from "@/validators/order.validation";
import { handleError } from "@/utils/api/error-handler";

export const paymentController = {
  async createCheckoutSession(request, userId) {
    const body = await request.json();

    const data = createCheckoutSessionSchema.parse(body);

    const session = await paymentService.createCheckoutSession(userId, data);

    return NextResponse.json(
      {
        success: true,
        message: "Stripe checkout session ready",
        data: session,
      },
      { status: 200 },
    );
  },

  async synchronizeOrderPayment(userId, orderId) {
    try {
      const validOrderId = orderIdSchema.parse(orderId);
      const result = await paymentSynchronizationService.synchronizePayment(
        userId,
        validOrderId,
      );

      return NextResponse.json(
        {
          success: true,
          message: "Payment status synchronized",
          data: result,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
