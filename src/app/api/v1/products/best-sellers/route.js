import { publicBestSellerController } from "@/controllers/public-best-seller.controller";
import { asyncHandler } from "@/utils/api/async-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = asyncHandler(() =>
  publicBestSellerController.getBestSellers(),
);
