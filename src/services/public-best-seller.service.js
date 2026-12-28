import "server-only";

import { bestSellerService } from "@/services/best-seller.service";
import { productRepository } from "@/repositories/product.repository";
import { getMonthlyDateRange } from "@/utils/analytics-date";
import { selectPublicBestSellers } from "@/utils/public-best-seller";

export const publicBestSellerService = {
  async getBestSellers() {
    const { startDate, endDate } = getMonthlyDateRange();
    const rankedProducts = await bestSellerService.getRankedProducts(
      startDate,
      endDate,
    );

    const productIds = [
      ...new Set(rankedProducts.map((product) => product.productId).filter(Boolean)),
    ];

    if (productIds.length === 0) return [];

    const { products } = await productRepository.findPublicProductsAdvanced({
      productIds,
      inStock: true,
      page: 1,
      limit: productIds.length,
    });

    return selectPublicBestSellers(rankedProducts, products);
  },
};
