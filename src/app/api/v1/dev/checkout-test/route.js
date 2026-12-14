import { NextResponse } from "next/server";

import { authHandler } from "@/utils/api/auth-handler";
import { checkoutService } from "@/services/checkout.service";
import { orderService } from "@/services/order.service";

import {
  checkoutPreviewSchema,
  placeOrderSchema,
} from "@/validators/checkout.validation";

export const POST = authHandler(async (request, context, session) => {
  if (process.env.NODE_ENV !== "development") {
    return new NextResponse(null, {
      status: 404,
    });
  }

  const body = await request.json();

  const { action, ...payload } = body;

  const userId = session.user.id;

  if (action === "preview") {
    const data = checkoutPreviewSchema.parse(payload);

    const checkout = await checkoutService.previewCheckout(userId, data);

    return NextResponse.json({
      success: true,
      data: checkout,
    });
  }

  if (action === "place-order") {
    const data = placeOrderSchema.parse(payload);

    const order = await orderService.placeOrder(userId, data);

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
      },
    });
  }
  return NextResponse.json(
    {
      success: false,
      message: "Invalid testing action",
    },
    {
      status: 400,
    },
  );
});
