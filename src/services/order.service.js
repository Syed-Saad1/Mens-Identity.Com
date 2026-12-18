import "server-only";
import { orderRepository } from "@/repositories/order.repository";
import { cartRepository } from "@/repositories/cart.repository";
import { checkoutRepository } from "@/repositories/checkout.repository";
import { lockCheckoutCatalog } from "@/utils/database/catalog-lock";
import { checkoutService } from "@/services/checkout.service";
import { orderIdempotencyService } from "@/services/order-idempotency.service";
import { generateOrderNumber } from "@/utils/checkout/order-number";
import { runTransaction } from "@/utils/database/run-transaction";
import { lockCustomerCheckout } from "@/utils/database/customer-lock";
import { ApiError } from "@/utils/api/api-error";
import { getOrderPaymentExpiry } from "@/utils/stripe.utils";
import { inventoryService } from "@/services/inventory.service";
import { variantRepository } from "@/repositories/variant.repository";
export const orderService = {
  async getOrders(userId, { page = 1, limit = 10, status } = {}) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      orderRepository.findByUserId(userId, {
        skip,
        take: limit,
        status,
      }),

      orderRepository.countByUserId(userId, status),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  },

  async getOrderById(userId, orderId) {
    const order = await orderRepository.findById(orderId, userId);

    if (!order) {
      throw new ApiError({
        status: 404,
        code: "ORDER_NOT_FOUND",
        message: "Order not found",
      });
    }

    return order;
  },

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
          const cart = await checkoutRepository.findCart(userId, tx);

          if (!cart || cart.items.length === 0) {
            throw new ApiError({
              status: 400,
              code: "EMPTY_CART",
              message: "Your cart is empty",
            });
          }

          await lockCheckoutCatalog(cart.items, tx);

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

              paymentExpiresAt:
                checkout.paymentMethod === "STRIPE"
                  ? getOrderPaymentExpiry()
                  : null,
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
      let recoveredOrder;

      try {
        recoveredOrder = await orderIdempotencyService.findExistingOrder(
          userId,
          data,
        );
      } catch (recoveryError) {
        if (recoveryError?.code === "IDEMPOTENCY_KEY_CONFLICT") {
          throw recoveryError;
        }

        throw error;
      }

      if (recoveredOrder) {
        return recoveredOrder;
      }

      throw error;
    }
  },

  async getOrderTracking(userId, orderId) {
    const order = await this.getOrderById(userId, orderId);

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      trackingNumber: order.trackingNumber,

      statusHistory: order.statusHistory.map((history) => ({
        id: history.id,
        previousStatus: history.previousStatus,
        newStatus: history.newStatus,
        createdAt: history.createdAt,
      })),

      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  },
};
