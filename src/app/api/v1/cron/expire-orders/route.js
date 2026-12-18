import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

import { orderExpirationService } from "@/services/order-expiration.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return false;
  }

  const authorization = request.headers.get("authorization") ?? "";

  const received = Buffer.from(authorization);
  const expected = Buffer.from(`Bearer ${secret}`);

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      {
        success: false,
        message: "Unauthorized",
      },
      { status: 401 },
    );
  }

  try {
    const result = await orderExpirationService.processExpiredOrders(10);

    return NextResponse.json({
      success: true,
      message: "Expired order processing completed",
      data: result,
    });
  } catch (error) {
    console.error("Order expiration job failed:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Order expiration processing failed",
      },
      { status: 500 },
    );
  }
}
