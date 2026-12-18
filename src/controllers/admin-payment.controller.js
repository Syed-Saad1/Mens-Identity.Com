import "server-only";

import { NextResponse } from "next/server";

import { adminPaymentService } from "@/services/admin-payment.service";

import {
  paymentQuerySchema,
  paymentIdSchema,
} from "@/validators/payment.validation";

export const adminPaymentController = {
  async getPayments(request) {
    const { searchParams } = new URL(request.url);

    const query = paymentQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const result = await adminPaymentService.getPayments(query);

    return NextResponse.json(
      {
        success: true,
        message: "Payments retrieved successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async getPaymentById(id) {
    const paymentId = paymentIdSchema.parse(id);

    const payment = await adminPaymentService.getPaymentById(paymentId);

    return NextResponse.json(
      {
        success: true,
        message: "Payment retrieved successfully",
        data: payment,
      },
      { status: 200 },
    );
  },
};
