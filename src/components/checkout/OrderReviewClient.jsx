"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useCreateCheckoutSession } from "@/hooks/use-payment";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useCheckoutPreview } from "@/hooks/use-checkout";
import { usePlaceOrder } from "@/hooks/use-orders";
import { queryKeys } from "@/constants/query-keys";
import { generateIdempotencyKey } from "@/utils/idempotency-key";
import {
  getCheckoutAttempt,
  saveCheckoutAttempt,
  clearCheckoutAttempt,
} from "@/utils/checkout-attempt";
import CheckoutHeader from "./CheckoutHeader";
import OrderReviewDetails from "./OrderReviewDetails";
import OrderReviewSummary from "./OrderReviewSummary";

const PAYMENT_METHODS = ["COD", "STRIPE"];
export default function OrderReviewClient({ addressId, paymentMethod }) {
  const router = useRouter();

  const { data: user, isPending, isError } = useCurrentUser();

  useEffect(() => {
    if (!isPending && !isError && !user) {
      router.replace("/register?redirect=/checkout/delivery");
    }
  }, [user, isPending, isError, router]);

  if (isPending) {
    return <ReviewMessage>Loading checkout...</ReviewMessage>;
  }

  if (isError) {
    return <ReviewMessage>Unable to verify your session.</ReviewMessage>;
  }

  if (!user) {
    return <ReviewMessage>Redirecting...</ReviewMessage>;
  }

  if (user.role !== "CUSTOMER") {
    return <ReviewMessage>Customer access required.</ReviewMessage>;
  }

  if (
    typeof addressId !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(addressId) ||
    !PAYMENT_METHODS.includes(paymentMethod)
  ) {
    return (
      <ReviewMessage href="/checkout/delivery">
        Invalid checkout details.
      </ReviewMessage>
    );
  }

  return (
    <ReviewContent
      key={`${user.id}-${addressId}-${paymentMethod}`}
      userId={user.id}
      addressId={addressId}
      paymentMethod={paymentMethod}
    />
  );
}

function ReviewMessage({ children, href }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-sm text-slate-500">{children}</p>

      {href && (
        <Link
          href={href}
          className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
        >
          Go Back
        </Link>
      )}
    </div>
  );
}

function ReviewContent({ userId, addressId, paymentMethod }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutateAsync: generatePreview } = useCheckoutPreview();

  const { mutateAsync: submitOrder } = usePlaceOrder(userId);
  const { mutateAsync: createCheckoutSession } =
    useCreateCheckoutSession(userId);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [preview, setPreview] = useState(null);
  const [pendingAttempt, setPendingAttempt] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewVersion, setPreviewVersion] = useState(0);

  const actionLock = useRef(false);
  const mounted = useRef(false);

  const paymentHref = `/checkout/payment?addressId=${addressId}&paymentMethod=${paymentMethod}`;

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPreview() {
      setIsLoading(true);
      setPreview(null);
      setError("");

      try {
        const savedAttempt = getCheckoutAttempt(userId);

        if (!active) return;

        if (savedAttempt?.orderId) {
          clearCheckoutAttempt(userId);

          setPendingAttempt(null);
          setCreatedOrder(null);
        } else if (savedAttempt) {
          setPendingAttempt(savedAttempt);
          setCreatedOrder(null);

          return;
        }

        setPendingAttempt(null);
        setCreatedOrder(null);

        const result = await generatePreview({
          addressId,
          paymentMethod,
        });

        if (active) {
          setPreview(result);
        }
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message || "Unable to prepare checkout.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadPreview();

    return () => {
      active = false;
    };
  }, [userId, addressId, paymentMethod, generatePreview, previewVersion]);

  async function refreshCustomerData() {
    await Promise.allSettled([
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.detail(userId),
      }),

      queryClient.invalidateQueries({
        queryKey: ["orders", userId],
      }),
    ]);
  }

  async function redirectToStripe(orderId) {
    const session = await createCheckoutSession(orderId);
    if (session?.orderId !== orderId || !session?.checkoutUrl) {
      throw new Error("Invalid Stripe Checkout Session.");
    }
    const checkoutUrl = new URL(session.checkoutUrl);
    if (
      checkoutUrl.protocol !== "https:" ||
      checkoutUrl.hostname !== "checkout.stripe.com"
    ) {
      throw new Error("Invalid Stripe checkout URL.");
    }
    const savedAttempt = getCheckoutAttempt(userId);

    if (savedAttempt?.orderId === orderId) {
      clearCheckoutAttempt(userId);
    }

    window.location.assign(checkoutUrl.href);
  }

  async function handlePlaceOrder() {
    if (
      actionLock.current ||
      isLoading ||
      (!preview && !pendingAttempt && !createdOrder)
    ) {
      return;
    }

    actionLock.current = true;
    setIsSubmitting(true);
    setError("");

    let payload;
    let isRedirecting = false;

    try {
      payload = getCheckoutAttempt(userId) ?? pendingAttempt;
      if (
        payload &&
        !payload.orderId &&
        (payload.addressId !== addressId ||
          payload.paymentMethod !== paymentMethod)
      ) {
        throw new Error(
          "A previous order submission is unresolved. " +
            "Please return to its original checkout before continuing.",
        );
      }
      if (!payload) {
        if (!preview) {
          throw new Error("Checkout details are unavailable.");
        }

        payload = {
          addressId,
          paymentMethod,
          expectedTotal: preview.pricing.totalAmount,
          checkoutFingerprint: preview.checkoutFingerprint,
          idempotencyKey: generateIdempotencyKey(),
        };

        saveCheckoutAttempt(userId, payload);
      }

      setPendingAttempt(payload);

      let orderId = payload.orderId ?? createdOrder?.id;
      if (!orderId) {
        const { orderId: storedOrderId, ...orderPayload } = payload;

        const order = await submitOrder(orderPayload);

        if (!order?.id || !/^[a-fA-F0-9]{24}$/.test(order.id)) {
          throw new Error("Order response could not be verified.");
        }

        orderId = order.id;
        payload = {
          ...payload,
          orderId,
        };

        saveCheckoutAttempt(userId, payload);

        if (mounted.current) {
          setPendingAttempt(payload);

          setCreatedOrder({
            id: orderId,
            paymentMethod: payload.paymentMethod,
          });
        }
      }
      if (!mounted.current) {
        return;
      }
      if (payload.paymentMethod === "COD") {
        clearCheckoutAttempt(userId);

        router.replace(
          `/checkout/success?orderId=${encodeURIComponent(orderId)}`,
        );

        isRedirecting = true;
        return;
      }

      if (payload.paymentMethod === "STRIPE") {
        await redirectToStripe(orderId);

        isRedirecting = true;
        return;
      }

      throw new Error("Unsupported payment method.");
    } catch (error) {
      setError(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          error.message ||
          "Unable to complete checkout. Please retry safely.",
      );
      

      if (payload) {
        try {
          await refreshCustomerData();
        } catch (refreshError) {
          
        }
      }

      if (mounted.current) {
        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to complete checkout. Please retry safely.",
        );
      }
    } finally {
      if (!isRedirecting) {
        actionLock.current = false;

        if (mounted.current) {
          setIsSubmitting(false);
        }
      }
    }
  }

  if (isLoading) {
    return (
      <ReviewMessage>
        Validating delivery details, prices and stock...
      </ReviewMessage>
    );
  }

  if (pendingAttempt) {
    const isOrderCreated = Boolean(pendingAttempt.orderId || createdOrder?.id);

    const isStripe = pendingAttempt.paymentMethod === "STRIPE";

    const orderId = pendingAttempt.orderId ?? createdOrder?.id;

    const isPaymentPending = isOrderCreated && isStripe;

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4">
          <h2 className="text-xl font-semibold">
            {isPaymentPending
              ? "Complete Your Payment"
              : isOrderCreated
                ? "Order Created"
                : "Order Confirmation Pending"}
          </h2>

          <p className="text-sm text-slate-500">
            {isPaymentPending
              ? "Your order has been created. Continue to Stripe to complete your payment."
              : isOrderCreated
                ? "Your order has been successfully created."
                : "An order submission has already been started. Retry the same request without creating a duplicate order."}
          </p>

          <p className="font-semibold">
            Rs. {pendingAttempt.expectedTotal.toLocaleString("en-PK")}
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="min-h-11 bg-primary text-white rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {isSubmitting
              ? isPaymentPending
                ? "Redirecting to Stripe..."
                : "Confirming..."
              : isPaymentPending
                ? "Continue to Payment"
                : isOrderCreated
                  ? "View Confirmation"
                  : "Retry Order Confirmation"}
          </button>

          {isOrderCreated && !isSubmitting && (
            <Link
              href={`/orders/${encodeURIComponent(orderId)}`}
              className="text-sm text-center text-slate-600 hover:underline"
            >
              View Order Details
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-4">
        <p role="alert" className="text-sm text-red-600">
          {error || "Unable to load checkout preview."}
        </p>

        <button
          type="button"
          onClick={() => setPreviewVersion((previous) => previous + 1)}
          className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
        >
          Retry Preview
        </button>

        <Link href="/cart" className="text-sm hover:underline">
          Back to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-[#111827]">
      <CheckoutHeader
        step={3}
        total={preview.pricing.totalAmount}
        backHref={paymentHref}
        backLabel="Payment"
      />

      <main className="max-w-7xl w-full mx-auto px-4 lg:px-8 py-4 lg:py-8 pb-12">
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          <OrderReviewDetails preview={preview} disabled={isSubmitting} />

          <OrderReviewSummary
            pricing={preview.pricing}
            paymentMethod={preview.paymentMethod}
            onPlaceOrder={handlePlaceOrder}
            isPending={isSubmitting}
            disabled={!preview || isLoading}
          />
        </div>
      </main>
    </div>
  );
}
