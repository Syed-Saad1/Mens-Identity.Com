"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-auth";

import CheckoutHeader from "./CheckoutHeader";
import PaymentMethodCard from "./PaymentMethodCard";
import PaymentOrderSummary from "./PaymentOrderSummary";
import { useAddress } from "@/hooks/use-addresses";
import { useCart } from "@/features/cart/hooks/use-cart";
import { CheckoutSkeleton } from "@/components/ui/skeleton";

const PAYMENT_METHODS = ["COD", "STRIPE"];

export default function PaymentSelectionClient({
  addressId,
  initialPaymentMethod,
}) {
  const router = useRouter();

  const { data: user, isPending, isError } = useCurrentUser();

  useEffect(() => {
    if (!isPending && !isError && !user) {
      router.replace("/register?redirect=/checkout/delivery");
    }
  }, [user, isPending, isError, router]);

  if (isPending) {
    return <CheckoutSkeleton step={2} />;
  }

  if (isError) {
    return <CheckoutMessage>Unable to verify your session.</CheckoutMessage>;
  }

  if (!user) {
    return <CheckoutMessage>Redirecting...</CheckoutMessage>;
  }

  if (user.role !== "CUSTOMER") {
    return <CheckoutMessage>Customer access required.</CheckoutMessage>;
  }

  if (typeof addressId !== "string" || !/^[a-fA-F0-9]{24}$/.test(addressId)) {
    return (
      <CheckoutMessage href="/checkout/delivery">
        Please select a valid delivery address.
      </CheckoutMessage>
    );
  }

  return (
    <PaymentContent
      key={`${user.id}-${addressId}`}
      userId={user.id}
      addressId={addressId}
      initialPaymentMethod={initialPaymentMethod}
    />
  );
}

function CheckoutMessage({ children, href }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-4">
      <p className="text-sm text-slate-500 text-center">{children}</p>

      {href && (
        <Link
          href={href}
          className="bg-primary text-white rounded-lg px-6 py-3 text-sm"
        >
          Go Back
        </Link>
      )}
    </div>
  );
}

function PaymentContent({ userId, addressId, initialPaymentMethod }) {
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState(
    PAYMENT_METHODS.includes(initialPaymentMethod)
      ? initialPaymentMethod
      : "COD",
  );

  const addressQuery = useAddress(userId, addressId);
  const cartQuery = useCart(userId);

  const address = addressQuery.data;
  const cart = cartQuery.data;

  const total = cart?.summary?.total ?? 0;

  const canContinue =
    Boolean(address?.id) &&
    Boolean(cart?.summary?.canCheckout) &&
    PAYMENT_METHODS.includes(paymentMethod) &&
    !addressQuery.isError &&
    !cartQuery.isError &&
    !addressQuery.isFetching &&
    !cartQuery.isFetching;

  function handleReviewOrder() {
    if (!canContinue) return;

    const params = new URLSearchParams({
      addressId,
      paymentMethod,
    });

    router.push(`/checkout/review?${params.toString()}`);
  }

  if (addressQuery.isPending || cartQuery.isPending) {
    return <CheckoutSkeleton step={2} label="Loading payment details" />;
  }

  if (addressQuery.isError || !address) {
    return (
      <CheckoutMessage href="/checkout/delivery">
        Unable to load the selected delivery address.
      </CheckoutMessage>
    );
  }

  if (cartQuery.isError) {
    return (
      <CheckoutMessage href="/cart">
        Unable to load your shopping cart.
      </CheckoutMessage>
    );
  }

  if (!cart?.summary?.canCheckout) {
    return (
      <CheckoutMessage href="/cart">
        Your cart is not ready for checkout.
      </CheckoutMessage>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-background text-on-background">
      <CheckoutHeader
        step={2}
        total={total}
        backHref={`/checkout/delivery?addressId=${encodeURIComponent(addressId)}`}
        backLabel="Delivery Details"
      />

      <main className="checkout-frame">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          <section
            aria-label="Payment method selection"
            className="flex flex-col gap-4 lg:col-span-8 lg:gap-6"
          >
            <div>
              <h1 className="text-2xl font-bold sm:text-[32px]">
                Payment method
              </h1>

              <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                Choose Cash on Delivery or secure online card payment in PKR.
              </p>
            </div>

            <PaymentMethodCard
              method="COD"
              selected={paymentMethod === "COD"}
              onSelect={setPaymentMethod}
              total={total}
            />

            <PaymentMethodCard
              method="STRIPE"
              selected={paymentMethod === "STRIPE"}
              onSelect={setPaymentMethod}
              total={total}
            />

          </section>

          <PaymentOrderSummary address={address} cart={cart} />

          <div className="lg:col-span-8 lg:flex lg:justify-end">
            <button
              type="button"
              onClick={handleReviewOrder}
              disabled={!canContinue}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary disabled:opacity-50 lg:w-auto"
            >
              Review Order
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
