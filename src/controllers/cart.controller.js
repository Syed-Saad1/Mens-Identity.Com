import "server-only";

import { NextResponse } from "next/server";

import { cartService } from "@/services/cart.service";
import { handleError } from "@/utils/api/error-handler";

import {
  addToCartSchema,
  updateCartItemSchema,
  mergeCartSchema,
  cartItemIdSchema,
} from "@/validators/cart.validation";

export const cartController = {
  async getCart(userId) {
    try {
      const cart = await cartService.getCart(userId);

      return NextResponse.json(
        {
          success: true,
          message: "Cart retrieved successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async addItem(request, userId) {
    try {
      const body = await request.json();

      const data = addToCartSchema.parse(body);

      const cart = await cartService.addItem(userId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Item added to cart successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async updateItem(request, userId, itemId) {
    try {
      const validItemId = cartItemIdSchema.parse(itemId);

      const body = await request.json();

      const { quantity } = updateCartItemSchema.parse(body);

      const cart = await cartService.updateItem(userId, validItemId, quantity);

      return NextResponse.json(
        {
          success: true,
          message: "Cart item updated successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async removeItem(userId, itemId) {
    try {
      const validItemId = cartItemIdSchema.parse(itemId);

      const cart = await cartService.removeItem(userId, validItemId);

      return NextResponse.json(
        {
          success: true,
          message: "Cart item removed successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async clearCart(userId) {
    try {
      const cart = await cartService.clearCart(userId);

      return NextResponse.json(
        {
          success: true,
          message: "Cart cleared successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async mergeCart(request, userId) {
    try {
      const body = await request.json();

      const { items } = mergeCartSchema.parse(body);

      const cart = await cartService.mergeCart(userId, items);

      return NextResponse.json(
        {
          success: true,
          message: "Guest cart merged successfully",
          data: cart,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
