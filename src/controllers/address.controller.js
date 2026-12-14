import "server-only";

import { NextResponse } from "next/server";
import { addressService } from "@/services/address.service";

import {
  addressIdSchema,
  createAddressSchema,
  updateAddressSchema,
} from "@/validators/address.validation";
import { handleError } from "@/utils/api/error-handler";

export const addressController = {
  async getAddresses(userId) {
    try {
      const addresses = await addressService.getAddresses(userId);

      return NextResponse.json(
        {
          success: true,
          message: "Addresses fetched successfully",
          data: addresses,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async getAddress(userId, id) {
    try {
      const addressId = addressIdSchema.parse(id);

      const address = await addressService.getAddress(addressId, userId);

      return NextResponse.json(
        {
          success: true,
          message: "Address fetched successfully",
          data: address,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async createAddress(request, userId) {
    try {
      const body = await request.json();

      const data = createAddressSchema.parse(body);

      const address = await addressService.createAddress(userId, data);

      return NextResponse.json(
        {
          success: true,
          message: "Address created successfully",
          data: address,
        },
        { status: 201 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async updateAddress(request, userId, id) {
    try {
      const addressId = addressIdSchema.parse(id);

      const body = await request.json();

      const data = updateAddressSchema.parse(body);

      const address = await addressService.updateAddress(
        addressId,
        userId,
        data,
      );

      return NextResponse.json(
        {
          success: true,
          message: "Address updated successfully",
          data: address,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteAddress(userId, id) {
    try {
      const addressId = addressIdSchema.parse(id);

      const result = await addressService.deleteAddress(addressId, userId);

      return NextResponse.json(
        {
          success: true,
          message: "Address deleted successfully",
          data: result,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },

  async setDefaultAddress(userId, id) {
    try {
      const addressId = addressIdSchema.parse(id);

      const address = await addressService.setDefaultAddress(addressId, userId);

      return NextResponse.json(
        {
          success: true,
          message: "Default address updated successfully",
          data: address,
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  },
};
