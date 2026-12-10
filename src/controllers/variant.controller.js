import { NextResponse } from "next/server";

import { variantService } from "@/services/variant.service";

import { handleError } from "@/utils/api/error-handler";
import { createVariantSchema } from "@/validators/product.validation";
import { updateVariantSchema } from "@/validators/category.validator";

export const variantController = {
  async create(request, productId) {
    try {
      const body = await request.json();
      const data = createVariantSchema.parse(body);

      const variant = await variantService.create(productId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Variant created successfully",
          data: variant,
        },
        { status: 201 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async getAll(productId) {
    try {
      const variants = await variantService.getAll(productId);

      return NextResponse.json(
        {
          success: true,
          data: variants,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async getById(productId, variantId) {
    try {
      const variant = await variantService.getById(productId, variantId);

      return NextResponse.json(
        {
          success: true,
          data: variant,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async update(request, productId, variantId) {
    try {
      const body = await request.json();
      const data = updateVariantSchema.parse(body);

      const variant = await variantService.update(productId, variantId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Variant updated successfully",
          data: variant,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async remove(productId, variantId) {
    try {
      await variantService.remove(productId, variantId);

      return NextResponse.json(
        {
          success: true,
          message: "Variant deactivated successfully",
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
