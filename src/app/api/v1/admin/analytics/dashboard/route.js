import { adminAnalyticsController } from "@/controllers/admin-analytics.controller";
import { adminHandler } from "@/utils/api/admin-handler";

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

export const GET = adminHandler(async (request) => {
  return adminAnalyticsController.getDashboard(request);
});
