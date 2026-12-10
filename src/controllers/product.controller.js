import { NextResponse } from "next/server";

import { handleError } from "@/utils/api/error-handler";
import { createProductSchema } from "@/validators/product.validation";
import {
  productQuerySchema,
  updateProductSchema,
  updateProductStatusSchema,
} from "@/validators/category.validator";
import { productService } from "@/services/product.service";

export const productController = {
  async create(request) {
    try {
      const body = await request.json();
      const data = createProductSchema.parse(body);

      const product = await productService.create(data);

      return NextResponse.json(
        {
          success: true,
          message: "Product created successfully",
          data: product,
        },
        { status: 201 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
  async getAll(request) {
    try {
      const { searchParams } = new URL(request.url);

      const query = productQuerySchema.parse(Object.fromEntries(searchParams));

      const result = await productService.getAll(query);

      return NextResponse.json(
        {
          success: true,
          message: "Products fetched successfully",
          data: result.products,
          pagination: result.pagination,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
  async getById(id) {
    try {
      console.log("Step 4: Controller reached");

      const product = await productService.getById(id);

      console.log("Step 5: Product fetched");

      return NextResponse.json(
        {
          success: true,
          data: product,
        },
        { status: 200 },
      );
    } catch (error) {
      console.error("PRODUCT CONTROLLER ERROR:", error);

      return handleError(error);
    }
  },
  // async getById(id) {
  //   try {
  //     const product = await productService.getById(id);

  //     return NextResponse.json(
  //       {
  //         success: true,
  //         data: product,
  //       },
  //       { status: 200 },
  //     );
  //   } catch (error) {
  //     return handleError(error);
  //   }
  // },
  async update(request, id) {
    try {
      const body = await request.json();
      const data = updateProductSchema.parse(body);

      const product = await productService.update(id, data);

      return NextResponse.json(
        {
          success: true,
          message: "Product updated successfully",
          data: product,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
  async updateStatus(request, id) {
    try {
      const body = await request.json();

      const { status } = updateProductStatusSchema.parse(body);

      const product = await productService.updateStatus(id, status);

      return NextResponse.json(
        {
          success: true,
          message: "Product status updated successfully",
          data: product,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
  async remove(id) {
    try {
      await productService.remove(id);

      return NextResponse.json(
        {
          success: true,
          message: "Product deleted successfully",
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
