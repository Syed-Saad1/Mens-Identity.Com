import "server-only";

import { NextResponse } from "next/server";

import { checkoutService } from "@/services/checkout.service";

import { handleError } from "@/utils/api/error-handler";
import { checkoutPreviewSchema } from "@/validators/checkout.validation";

export const checkoutController = {
  async preview(request, userId) {
    try {
      const body = await request.json();

      const data = checkoutPreviewSchema.parse(body);

      const checkout = await checkoutService?.previewCheckout(userId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Checkout preview generated successfully",

          data: {
            addressId: checkout.addressId,
            deliveryAddress: checkout.deliveryAddress,
            paymentMethod: checkout.paymentMethod,
            items: checkout.items,
            pricing: checkout.pricing,
            checkoutFingerprint: checkout.checkoutFingerprint,
          },
        },
        {
          status: 200,
        },
      );
    } catch (error) {
      console.error("Checkout Preview Error:", error);

      return handleError(error);
    }
  },
};
