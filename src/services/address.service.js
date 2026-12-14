import "server-only";

import { prisma } from "@/lib/prisma";
import { addressRepository } from "@/repositories/address.repository";
import { ApiError } from "@/utils/api/api-error";

import { runTransaction } from "@/utils/database/run-transaction";
import { lockCustomerCheckout } from "@/utils/database/customer-lock";

async function runAddressTransaction(userId, callback) {
  return runTransaction(async (tx) => {
    await lockCustomerCheckout(userId, tx);

    return callback(tx);
  });
}

async function requireAddress(id, userId, db = prisma) {
  const address = await addressRepository.findById(id, userId, db);

  if (!address) {
    throw new ApiError({
      status: 404,
      code: "ADDRESS_NOT_FOUND",
      message: "Address not found",
    });
  }

  return address;
}

export const addressService = {
  async getAddresses(userId) {
    return addressRepository.findByUserId(userId);
  },

  async getAddress(id, userId) {
    return requireAddress(id, userId);
  },

  async createAddress(userId, data) {
    return runAddressTransaction(userId, async (tx) => {
      const defaultAddress = await addressRepository.findDefault(userId, tx);

      const isDefault = !defaultAddress || data.isDefault === true;

      if (isDefault) {
        await addressRepository.clearDefault(userId, tx);
      }

      return addressRepository.create(
        userId,
        {
          ...data,
          isDefault,
        },
        tx,
      );
    });
  },

  async updateAddress(id, userId, data) {
    return runAddressTransaction(userId, async (tx) => {
      await requireAddress(id, userId, tx);

      return addressRepository.update(id, userId, data, tx);
    });
  },

  async deleteAddress(id, userId) {
    return runAddressTransaction(userId, async (tx) => {
      const address = await requireAddress(id, userId, tx);

      await addressRepository.remove(id, userId, tx);

      if (address.isDefault) {
        const nextAddress = await addressRepository.findLatest(userId, tx);

        if (nextAddress) {
          await addressRepository.clearDefault(userId, tx);

          await addressRepository.setDefault(nextAddress.id, userId, tx);
        }
      }

      return { id };
    });
  },

  async setDefaultAddress(id, userId) {
    return runAddressTransaction(userId, async (tx) => {
      await requireAddress(id, userId, tx);

      await addressRepository.clearDefault(userId, tx);

      return addressRepository.setDefault(id, userId, tx);
    });
  },
};
