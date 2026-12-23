import "server-only";
import { NextResponse } from "next/server";
import { adminCustomerService } from "@/services/admin-customer.service";
import {
  adminCustomerIdSchema,
  adminCustomerQuerySchema,
  adminCustomerOrdersQuerySchema,
  updateCustomerStatusSchema,
} from "@/validators/admin-customer.validation";

export const adminCustomerController = {
  getCustomers: async (request) => {
    const searchParams = new URL(request.url).searchParams;

    const query = adminCustomerQuerySchema.parse(
      Object.fromEntries(searchParams),
    );

    const data = await adminCustomerService.getCustomers(query);

    return NextResponse.json({
      success: true,
      message: "Customers fetched successfully",
      data,
    });
  },
  getCustomerById: async (id) => {
    const customerId = adminCustomerIdSchema.parse(id);

    const data = await adminCustomerService.getCustomerById(customerId);

    return NextResponse.json({
      success: true,
      message: "Customer fetched successfully",
      data,
    });
  },
  getCustomerOrders: async (request, id) => {
    const customerId = adminCustomerIdSchema.parse(id);

    const searchParams = new URL(request.url).searchParams;

    const query = adminCustomerOrdersQuerySchema.parse(
      Object.fromEntries(searchParams),
    );

    const data = await adminCustomerService.getCustomerOrders(
      customerId,
      query,
    );

    return NextResponse.json({
      success: true,
      message: "Customer orders fetched successfully",
      data,
    });
  },
  updateCustomerStatus: async (request, id, adminId) => {
    const customerId = adminCustomerIdSchema.parse(id);

    const body = await request.json();

    const data = updateCustomerStatusSchema.parse(body);

    const result = await adminCustomerService.updateCustomerStatus(
      customerId,
      data,
      adminId,
    );

    return NextResponse.json({
      success: true,
      message: "Customer status updated successfully",
      data: result,
    });
  },
};
