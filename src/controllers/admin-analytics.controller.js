import "server-only";

import { NextResponse } from "next/server";

import { adminAnalyticsService } from "@/services/admin-analytics.service";

import {
  dashboardQuerySchema,
  salesAnalyticsQuerySchema,
} from "@/validators/admin-analytics.validation";

export const adminAnalyticsController = {
  getDashboard: async (request) => {
    const { searchParams } = new URL(request.url);

    const query = dashboardQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const data = await adminAnalyticsService.getDashboard(query);

    return NextResponse.json(
      {
        success: true,
        message: "Dashboard statistics fetched successfully",
        data,
      },
      { status: 200 },
    );
  },

  getSalesAnalytics: async (request) => {
    const { searchParams } = new URL(request.url);

    const query = salesAnalyticsQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const data = await adminAnalyticsService.getSalesAnalytics(query);

    return NextResponse.json(
      {
        success: true,
        message: "Sales analytics fetched successfully",
        data,
      },
      { status: 200 },
    );
  },
};
