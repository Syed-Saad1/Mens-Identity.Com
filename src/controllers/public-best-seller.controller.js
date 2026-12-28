import "server-only";

import { NextResponse } from "next/server";
import { publicBestSellerService } from "@/services/public-best-seller.service";

export const publicBestSellerController = {
  async getBestSellers() {
    const products = await publicBestSellerService.getBestSellers();

    return NextResponse.json(
      {
        success: true,
        message: "Best-selling products retrieved successfully",
        data: products,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  },
};
