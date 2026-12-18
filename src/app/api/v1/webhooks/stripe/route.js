import { stripeWebhookController } from "@/controllers/stripe-webhook.controller";

export const runtime = "nodejs";

export async function POST(request) {
  return stripeWebhookController.handleWebhook(request);
}
