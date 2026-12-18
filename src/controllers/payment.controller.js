import { NextResponse } from "next/server";

import { paymentService } from "@/services/payment.service";
import { createCheckoutSessionSchema } from "@/validators/payment.validation";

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
};
