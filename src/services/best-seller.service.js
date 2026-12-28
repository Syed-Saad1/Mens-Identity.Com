import "server-only";

import { adminAnalyticsRepository } from "@/repositories/admin-analytics.repository";
import { bestSellerRepository } from "@/repositories/best-seller.repository";
import { rankBestSellingProducts } from "@/utils/best-seller-ranking";

export const bestSellerService = {
  rank: rankBestSellingProducts,

  async getRankedProducts(startDate, endDate) {
    const soldVariants = await adminAnalyticsRepository.getSoldProductVariants(
      startDate,
      endDate,
    );

    const variantIds = [...new Set(soldVariants.map((row) => row.variantId))];
    const variants = await bestSellerRepository.findResolvableVariantsByIds(
      variantIds,
    );

    return rankBestSellingProducts(soldVariants, variants);
  },
};
