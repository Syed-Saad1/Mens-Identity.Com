import { adminHandler } from "@/utils/api/admin-handler";

import { adminAnalyticsController } from "@/controllers/admin-analytics.controller";

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

export const GET = adminHandler(async (request) => {
  return adminAnalyticsController.getSalesAnalytics(request);
});
