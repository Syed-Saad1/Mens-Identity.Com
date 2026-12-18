"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Truck,
  Package,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import { useOrder } from "@/hooks/use-orders";
import { useCreateCheckoutSession } from "@/hooks/use-payment";

import {
  formatPrice,
  formatOrderDate,
  formatPaymentMethod,
  getPaymentLabel,
  canPayOrder,
} from "@/utils/order-display";

import { clearMatchingCheckoutAttempt } from "@/utils/checkout-attempt";

import CustomerOrderGuard, { OrderPageMessage } from "./CustomerOrderGuard";

import AccountOrderLayout from "./AccountOrderLayout";
import OrderStatusBadge from "./OrderStatusBadge";
const cardClass = "bg-white border border-slate-200 rounded-xl p-4 lg:p-6";

export default function OrderDetailsClient({ orderId }) {
  if (!/^[a-fA-F0-9]{24}$/.test(orderId ?? "")) {
    return <OrderPageMessage>Invalid order ID.</OrderPageMessage>;
  }

  return (
    <CustomerOrderGuard redirectPath={`/orders/${orderId}`}>
      {(user) => (
        <OrderDetailsContent
          key={`${user.id}-${orderId}`}
          user={user}
          orderId={orderId}
        />
      )}
    </CustomerOrderGuard>
  );
}

function OrderDetailsContent({ user, orderId }) {
  const {
    data: order,
    isPending,
    isError,
    isFetching,
    error,
    refetch,
  } = useOrder(user.id, orderId);

  const { mutateAsync: createCheckoutSession } = useCreateCheckoutSession(
    user.id,
  );

  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const paymentLock = useRef(false);
  const mounted = useRef(false);

  const payment = order?.payments?.[0];

  const isStripe = payment?.method === "STRIPE";

  const canPay = canPayOrder(order);
  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!order || isError || isFetching) return;

    const shouldClear =
      order.status === "CANCELLED" ||
      payment?.method === "COD" ||
      ["PAID", "CANCELLED", "REFUNDED"].includes(payment?.status);

    if (shouldClear) {
      try {
        clearMatchingCheckoutAttempt(user.id, order.id);
      } catch (error) {
        console.error("Checkout cleanup failed:", error);
      }
    }
  }, [
    user.id,
    order?.id,
    order?.status,
    payment?.method,
    payment?.status,
    isError,
    isFetching,
  ]);

  async function handlePayNow() {
    if (paymentLock.current || !canPayOrder(order) || isFetching) {
      return;
    }

    paymentLock.current = true;
    setIsPaying(true);
    setPaymentError("");

    let isRedirecting = false;

    try {
      const session = await createCheckoutSession(order.id);

      if (session?.orderId !== order.id || !session?.checkoutUrl) {
        throw new Error("Invalid Stripe Checkout Session.");
      }

      const checkoutUrl = new URL(session.checkoutUrl);

      if (
        checkoutUrl.protocol !== "https:" ||
        checkoutUrl.hostname !== "checkout.stripe.com"
      ) {
        throw new Error("Invalid Stripe checkout URL.");
      }

      if (!mounted.current) return;

      window.location.assign(checkoutUrl.href);

      isRedirecting = true;
    } catch (error) {
      console.error("Stripe payment error:", error);

      if (mounted.current) {
        setPaymentError(
          error.response?.data?.message ||
            error.message ||
            "Unable to initiate payment. Please try again.",
        );

        await refetch();
      }
    } finally {
      if (!isRedirecting) {
        paymentLock.current = false;

        if (mounted.current) {
          setIsPaying(false);
        }
      }
    }
  }

  if (isPending) {
    return <OrderPageMessage>Loading order details...</OrderPageMessage>;
  }
  if (isError || !order) {
    const unavailable = [403, 404].includes(error?.response?.status);

    return (
      <OrderPageMessage onRetry={unavailable ? undefined : refetch}>
        {unavailable
          ? "Order not found or unavailable."
          : "Unable to load order details."}
      </OrderPageMessage>
    );
  }

  const address = order.deliveryAddress;

  const subtotal = order.subtotal - order.discountAmount;

  const totalLabel =
    payment?.status === "PAID"
      ? "Total Paid"
      : ["PENDING", "UNDER_REVIEW"].includes(payment?.status) &&
          order.status !== "CANCELLED"
        ? "Total Payable"
        : "Order Total";

  return (
    <div className="min-h-screen bg-background text-[#111827]">
      <AccountOrderLayout user={user}>
        <section className="flex flex-col gap-6">
          <Link
            href="/orders"
            className="flex items-center gap-2 text-sm text-slate-500 hover:underline"
          >
            <ArrowLeft size={18} />
            Back to My Orders
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h1 className="text-2xl lg:text-[32px] font-bold break-all">
                Order #{order.orderNumber}
              </h1>

              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.status} />

                <OrderStatusBadge
                  status={payment?.status}
                  label={`Payment: ${getPaymentLabel(payment)}`}
                />
              </div>

              <p className="text-xs text-slate-500">
                Placed on {formatOrderDate(order.createdAt, true)}
                {" • "}
                Payment Method: {formatPaymentMethod(payment?.method)}
              </p>
            </div>

            <Link
              href={`/orders/${order.id}/tracking`}
              className="min-h-11 px-4 bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium shrink-0"
            >
              <Truck size={18} />
              Track Shipment
            </Link>
          </div>

          {payment?.method === "BANK_TRANSFER" &&
            payment.status === "PENDING" &&
            !["CANCELLED", "RETURNED"].includes(order.status) && (
              <div className="border border-amber-200 bg-amber-50 rounded-xl p-4 text-sm text-amber-900">
                Bank transfer payment is pending. Do not transfer money until
                verified payment instructions are available.
              </div>
            )}

          {isStripe && (
            <div className={`${cardClass} flex flex-col gap-4`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CreditCard size={22} className="text-primary" />

                  <h2 className="font-semibold">Payment Information</h2>
                </div>

                <OrderStatusBadge status={payment.status} />
              </div>

              <div className="border-t border-slate-200 pt-4 flex flex-col gap-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Payment Method</span>

                  <span className="font-medium">Stripe</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">{totalLabel}</span>

                  <span className="font-semibold tabular-nums">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>

                {canPay && order.paymentExpiresAt && (
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Payment Deadline</span>

                    <span className="font-medium text-right">
                      {formatOrderDate(order.paymentExpiresAt, true)}
                    </span>
                  </div>
                )}
              </div>

              {canPay && (
                <>
                  <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 text-sm text-amber-900">
                    Your payment is not yet confirmed. Continue to Stripe to
                    complete your order payment.
                  </div>

                  <button
                    type="button"
                    onClick={handlePayNow}
                    disabled={isPaying || isFetching}
                    className="w-full lg:w-auto lg:self-end min-h-11 px-6 bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50"
                  >
                    {isPaying ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <CreditCard size={18} />
                    )}

                    {isPaying ? "Redirecting to Stripe..." : "Pay Now"}

                    {!isPaying && <ArrowRight size={18} />}
                  </button>

                  <div className="flex items-center justify-center lg:justify-end gap-2 text-xs text-slate-500">
                    <ShieldCheck size={16} />
                    Secure payment powered by Stripe
                  </div>
                </>
              )}

              {paymentError && (
                <p role="alert" className="text-sm text-red-600">
                  {paymentError}
                </p>
              )}

              {payment.status === "PAID" && (
                <div className="border border-green-200 bg-green-50 rounded-lg p-3 text-sm text-green-800">
                  Your payment has been successfully verified.
                </div>
              )}

              {order.status === "CANCELLED" && (
                <div className="border border-slate-200 bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
                  This order has been cancelled. No further payment is required.
                </div>
              )}

              {!canPay &&
                order.status === "PENDING" &&
                ["PENDING", "FAILED"].includes(payment.status) && (
                  <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 text-sm text-amber-900">
                    Online payment is currently unavailable for this order.
                    Refresh your order status.
                  </div>
                )}
            </div>
          )}

          <div className={cardClass}>
            <h2 className="font-semibold border-b border-slate-200 pb-4">
              Items Ordered ({order.items.length})
            </h2>

            <div className="divide-y divide-slate-200">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-4">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                      <Package className="text-slate-400" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold wrap-break-word">
                      {item.productName}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {[
                        item.color,
                        item.size,
                        `SKU: ${item.sku}`,
                        `Qty: ${item.quantity}`,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>

                  <span className="text-sm font-semibold tabular-nums shrink-0">
                    {formatPrice(item.totalPrice)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={cardClass}>
              <h2 className="font-semibold mb-4">Delivery Address</h2>

              <p className="text-sm font-medium">{address.fullName}</p>

              <p className="text-sm text-slate-500 mt-2 wrap-break-word">
                {[
                  address.addressLine,
                  address.city,
                  address.province,
                  address.postalCode,
                  address.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <p className="text-sm mt-2">{address.phone}</p>

              {address.landmark && (
                <p className="text-xs text-slate-500 mt-2">
                  Landmark: {address.landmark}
                </p>
              )}
            </div>

            <div className={cardClass}>
              <h2 className="font-semibold mb-4">Payment Summary</h2>

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Items Subtotal</span>

                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Flat Shipping</span>

                  <span>{formatPrice(order.shippingAmount)}</span>
                </div>

                <div className="flex justify-between gap-3 border-t border-slate-200 pt-3 font-semibold">
                  <span>{totalLabel}</span>

                  <span className="tabular-nums">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </AccountOrderLayout>
    </div>
  );
}
