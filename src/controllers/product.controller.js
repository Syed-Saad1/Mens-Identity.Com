import { NextResponse } from "next/server";

import { handleError } from "@/utils/api/error-handler";
import { productService } from "@/services/product.service";
import {
  createProductSchema,
  publicProductQuerySchema,
  updateProductSchema,
} from "@/validators/product.validation";
import {
  productQuerySchema,
  updateProductStatusSchema,
} from "@/validators/category.validator";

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
      const product = await productService.getById(id);

      return NextResponse.json(
        {
          success: true,
          data: product,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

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

export async function getPublicProductsController(request) {
  try {
    const { searchParams } = new URL(request.url);

    const query = publicProductQuerySchema.parse(
      Object.fromEntries(searchParams),
    );

    const { products, pagination } =
      await productService.getPublicProducts(query);

    return NextResponse.json(
      {
        success: true,
        message: "Products retrieved successfully",
        data: products,
        pagination,
      },
      { status: 200 },
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function getPublicProductDetailController(request, { params }) {
  try {
    const { slug } = await params;

    const product = await productService.getPublicProductBySlug(slug);

    return NextResponse.json(
      {
        success: true,
        message: "Product retrieved successfully",
        data: product,
      },
      { status: 200 },
    );
  } catch (error) {
    return handleError(error);
  }
}
