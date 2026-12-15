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

const PAYMENT_METHODS = ["COD", "BANK_TRANSFER"];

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
    return <CheckoutMessage>Loading checkout...</CheckoutMessage>;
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
    return <CheckoutMessage>Loading payment details...</CheckoutMessage>;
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
    <div className="min-h-screen bg-background text-[#111827]">
      <CheckoutHeader
        step={2}
        total={total}
        backHref={`/checkout/delivery?addressId=${encodeURIComponent(addressId)}`}
        backLabel="Delivery Details"
      />

      <main className="max-w-7xl w-full mx-auto px-4 lg:px-8 py-4 lg:py-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          <section
            aria-label="Payment method selection"
            className="lg:col-span-8 flex flex-col gap-4 lg:gap-6"
          >
            <div className="hidden lg:block">
              <h1 className="text-[32px] font-bold">Payment Method</h1>

              <p className="text-sm text-slate-500 mt-1">
                Choose Cash on Delivery or manual Bank Transfer in PKR.
              </p>
            </div>

            <PaymentMethodCard
              method="COD"
              selected={paymentMethod === "COD"}
              onSelect={setPaymentMethod}
              total={total}
            />

            <PaymentMethodCard
              method="BANK_TRANSFER"
              selected={paymentMethod === "BANK_TRANSFER"}
              onSelect={setPaymentMethod}
              total={total}
            />

            <div className="flex lg:justify-end">
              <button
                type="button"
                onClick={handleReviewOrder}
                disabled={!canContinue}
                className="w-full lg:w-auto min-h-11 px-6 bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
              >
                Review Order
                <ArrowRight size={18} />
              </button>
            </div>
          </section>

          <PaymentOrderSummary address={address} cart={cart} />
        </div>
      </main>
    </div>
  );
}
