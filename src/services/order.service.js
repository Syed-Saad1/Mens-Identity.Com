import "server-only";

import { orderRepository } from "@/repositories/order.repository";
import { cartRepository } from "@/repositories/cart.repository";
import { variantRepository } from "@/repositories/variant.repository";

import { checkoutService } from "@/services/checkout.service";
import { orderIdempotencyService } from "@/services/order-idempotency.service";

import { generateOrderNumber } from "@/utils/checkout/order-number";

import { runTransaction } from "@/utils/database/run-transaction";
import { lockCustomerCheckout } from "@/utils/database/customer-lock";

import { ApiError } from "@/utils/api/api-error";

export const orderService = {
  async placeOrder(userId, data) {
    const existingOrder = await orderIdempotencyService.findExistingOrder(
      userId,
      data,
    );

    if (existingOrder) {
      return existingOrder;
    }

    const requestFingerprint = orderIdempotencyService.generateFingerprint(
      userId,
      data,
    );

    try {
      return await runTransaction(
        async (tx) => {
          await lockCustomerCheckout(userId, tx);

          const existingOrder = await orderIdempotencyService.findExistingOrder(
            userId,
            data,
            tx,
          );

          if (existingOrder) {
            return existingOrder;
          }

          const checkout = await checkoutService.validateCheckout(
            userId,
            data,
            tx,
          );

          const orderNumber = generateOrderNumber();

          const order = await orderRepository.createOrder(
            {
              userId,
              orderNumber,

              idempotencyKey: data.idempotencyKey,
              requestFingerprint,

              status: "PENDING",

              ...checkout.pricing,

              deliveryAddress: checkout.deliveryAddress,

              customerNote: data.customerNote?.trim() || null,
            },
            tx,
          );

          await orderRepository.createOrderItems(order.id, checkout.items, tx);

          for (const item of checkout.items) {
            const result = await variantRepository.deductStock(item, tx);

            if (result.count !== 1) {
              throw new ApiError({
                status: 409,
                code: "INVENTORY_CONFLICT",
                message: `Stock or pricing changed for ${item.productName}. Please review your cart.`,
              });
            }
          }

          await orderRepository.createPayment(
            order.id,
            {
              method: checkout.paymentMethod,
              status: "PENDING",
              amount: checkout.pricing.totalAmount,
              currency: checkout.pricing.currency,
            },
            tx,
          );

          await orderRepository.createStatusHistory(
            order.id,
            {
              previousStatus: null,
              newStatus: "PENDING",
              changedById: userId,
              note: "Order placed successfully",
            },
            tx,
          );

          await cartRepository.clearItems(checkout.cartId, tx);

          const completedOrder = await orderRepository.findById(
            order.id,
            userId,
            tx,
          );

          if (!completedOrder) {
            throw new ApiError({
              status: 500,
              code: "ORDER_CREATION_FAILED",
              message: "Unable to retrieve created order",
            });
          }

          return completedOrder;
        },
        {
          retryUniqueConflict: true,
        },
      );
    } catch (error) {
      const recoveredOrder = await orderIdempotencyService.findExistingOrder(
        userId,
        data,
      );

      if (recoveredOrder) {
        return recoveredOrder;
      }

      throw error;
    }
  },
};
