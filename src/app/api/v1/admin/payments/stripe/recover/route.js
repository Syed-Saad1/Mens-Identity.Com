import { NextResponse } from "next/server";
import { adminHandler } from "@/utils/api/admin-handler";
import { stripeWebhookService } from "@/services/stripe-webhook.service";

export const runtime = "nodejs";

export const POST = adminHandler(async (request) => {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { success: false, message: "Not found" },
      { status: 404 },
    );
  }

  const { eventId } = await request.json();

  if (typeof eventId !== "string" || !/^evt_[a-zA-Z0-9]+$/.test(eventId)) {
    return NextResponse.json(
      { success: false, message: "Invalid Stripe event ID" },
      { status: 400 },
    );
  }

  const result = await stripeWebhookService.recoverPayment(eventId);

  return NextResponse.json({
    success: true,
    message: "Stripe payment recovery completed",
    data: result,
  });
});
