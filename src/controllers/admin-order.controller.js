import "server-only";

import { NextResponse } from "next/server";

import { adminOrderService } from "@/services/admin-order.service";

import {
  adminOrderIdSchema,
  adminOrderQuerySchema,
  updateOrderStatusSchema,
  updateOrderTrackingSchema,
  cancelOrderSchema,
  collectCodPaymentSchema,
} from "@/validators/admin-order.validation";

export const adminOrderController = {
  async getOrders(request) {
    const { searchParams } = new URL(request.url);

    const query = adminOrderQuerySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const result = await adminOrderService.getOrders(query);

    return NextResponse.json(
      {
        success: true,
        message: "Orders retrieved successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async getOrderById(id) {
    const orderId = adminOrderIdSchema.parse(id);

    const result = await adminOrderService.getOrderById(orderId);

    return NextResponse.json(
      {
        success: true,
        message: "Order retrieved successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async updateOrderStatus(request, id, adminId) {
    const orderId = adminOrderIdSchema.parse(id);

    const body = await request.json();

    const data = updateOrderStatusSchema.parse(body);

    const result = await adminOrderService.updateOrderStatus(
      orderId,
      data,
      adminId,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Order status updated successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async updateOrderTracking(request, id, adminId) {
    const orderId = adminOrderIdSchema.parse(id);

    const body = await request.json();

    const data = updateOrderTrackingSchema.parse(body);

    const result = await adminOrderService.updateOrderTracking(
      orderId,
      data,
      adminId,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Tracking information updated successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async cancelOrder(request, id, adminId) {
    const orderId = adminOrderIdSchema.parse(id);

    const body = await request.json();

    const data = cancelOrderSchema.parse(body);

    const result = await adminOrderService.cancelOrder(orderId, data, adminId);

    return NextResponse.json(
      {
        success: true,
        message: "Order cancelled successfully",
        data: result,
      },
      { status: 200 },
    );
  },

  async collectCodPayment(request, id, adminId) {
    const orderId = adminOrderIdSchema.parse(id);

    const body = await request.json();

    const data = collectCodPaymentSchema.parse(body);

    const result = await adminOrderService.collectCodPayment(
      orderId,
      data,
      adminId,
    );

    return NextResponse.json(
      {
        success: true,
        message: "COD payment collected successfully",
        data: result,
      },
      { status: 200 },
    );
  },
};
