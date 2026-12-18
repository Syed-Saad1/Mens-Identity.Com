import "server-only";

import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { stripeWebhookService } from "@/services/stripe-webhook.service";

export const stripeWebhookController = {
  async handleWebhook(request) {
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        {
          success: false,
          message: "Stripe signature is missing",
        },
        { status: 400 },
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("Stripe webhook secret is missing");

      return NextResponse.json(
        {
          success: false,
          message: "Webhook configuration error",
        },
        { status: 500 },
      );
    }

    const rawBody = await request.text();

    if (!rawBody) {
      return NextResponse.json(
        {
          success: false,
          message: "Webhook payload is missing",
        },
        { status: 400 },
      );
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (error) {
      console.error("Stripe signature verification failed:", error.message);

      return NextResponse.json(
        {
          success: false,
          message: "Invalid Stripe signature",
        },
        { status: 400 },
      );
    }

    try {
      const result = await stripeWebhookService.processEvent(event);

      console.log("Stripe webhook processed:", {
        eventId: event.id,
        eventType: event.type,
        result,
      });

      return NextResponse.json({ received: true }, { status: 200 });
    } catch (error) {
      console.error(
        "Stripe webhook processing failed:",
        event.id,
        error.message,
      );

      return NextResponse.json(
        {
          success: false,
          message: "Webhook processing failed",
        },
        { status: 500 },
      );
    }
  },
};
