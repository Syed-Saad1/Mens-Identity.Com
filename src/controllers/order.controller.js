import "server-only";

import { NextResponse } from "next/server";

import { orderService } from "@/services/order.service";
import { orderIdSchema, orderQuerySchema } from "@/validators/order.validation";

import { formatOrderResponse } from "@/utils/order-response";
import { placeOrderSchema } from "@/validators/checkout.validation";

import { handleError } from "@/utils/api/error-handler";

export const orderController = {
  async getOrders(request, userId) {
    try {
      const { searchParams } = new URL(request.url);

      const query = orderQuerySchema.parse(Object.fromEntries(searchParams));

      const result = await orderService.getOrders(userId, query);

      return NextResponse.json(
        {
          success: true,
          message: "Orders retrieved successfully",
          data: {
            orders: result.orders.map(formatOrderResponse),
            pagination: result.pagination,
          },
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async getOrderById(userId, id) {
    try {
      const orderId = orderIdSchema.parse(id);

      const order = await orderService.getOrderById(userId, orderId);

      return NextResponse.json(
        {
          success: true,
          message: "Order retrieved successfully",
          data: formatOrderResponse(order),
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async placeOrder(request, userId) {
    try {
      const body = await request.json();

      const data = placeOrderSchema.parse(body);

      const order = await orderService.placeOrder(userId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Order placed successfully",

          data: {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,

            subtotal: order.subtotal,
            discountAmount: order.discountAmount,
            shippingAmount: order.shippingAmount,
            totalAmount: order.totalAmount,
            currency: order.currency,

            deliveryAddress: order.deliveryAddress,
            customerNote: order.customerNote,

            items: order.items.map((item) => ({
              id: item.id,
              variantId: item.variantId,
              productName: item.productName,
              variantName: item.variantName,
              sku: item.sku,
              image: item.image,
              color: item.color,
              size: item.size,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discountPerUnit: item.discountPerUnit,
              totalPrice: item.totalPrice,
            })),

            payments: order.verifiedPayments.map((payment) => ({
              id: payment.id,
              method: payment.method,
              status: payment.status,
              amount: payment.amount,
              currency: payment.currency,
            })),

            createdAt: order.createdAt,
          },
        },
        {
          status: 201,
        },
      );
    } catch (error) {
      if (error instanceof SyntaxError) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid JSON request body",
            code: "INVALID_JSON",
            errors: null,
          },
          { status: 400 },
        );
      }
      return handleError(error);
    }
  },

  async getOrderTracking(userId, id) {
    try {
      const orderId = orderIdSchema.parse(id);

      const tracking = await orderService.getOrderTracking(userId, orderId);

      return NextResponse.json(
        {
          success: true,
          message: "Order tracking retrieved successfully",
          data: tracking,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
