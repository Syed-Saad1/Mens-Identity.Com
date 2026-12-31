"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAddresses, useCreateAddress, useUpdateAddress } from "@/hooks/use-addresses";

import CheckoutPageHeading from "./CheckoutPageHeading";
import DeliveryAddressForm from "./DeliveryAddressForm";
import CheckoutOrderSummary from "./CheckoutOrderSummary";
import { useCart } from "@/features/cart/hooks/use-cart";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { CheckoutSkeleton } from "@/components/ui/skeleton";
export default function DeliveryDetailsClient({ initialAddressId }) {
  const router = useRouter();

  const { data: user, isPending, isError } = useCurrentUser();

  const userId =
    !isPending && !isError && user?.role === "CUSTOMER" ? user.id : undefined;

  useEffect(() => {
    if (!isPending && !isError && !user) {
      router.replace("/register?redirect=/checkout/delivery");
    }
  }, [user, isPending, isError, router]);

  if (isPending) {
    return <CheckoutSkeleton step={1} variant="delivery" />;
  }

  if (isError) {
    return <CheckoutMessage>Unable to verify your session.</CheckoutMessage>;
  }

  if (!user) {
    return <CheckoutMessage>Redirecting...</CheckoutMessage>;
  }

  if (!userId) {
    return <CheckoutMessage>Customer access required.</CheckoutMessage>;
  }

  return (
    <DeliveryContent
      key={`${userId}-${initialAddressId ?? ""}`}
      userId={userId}
      email={user.email}
      initialAddressId={initialAddressId}
    />
  );
}

function CheckoutMessage({ children }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <p className="text-sm text-slate-500">{children}</p>
    </div>
  );
}
function DeliveryContent({ userId, email, initialAddressId }) {
  const router = useRouter();

  const [useNewAddress, setUseNewAddress] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const actionLock = useRef(false);

  const addressesQuery = useAddresses(userId);
  const cartQuery = useCart(userId);

  const createAddress = useCreateAddress(userId);
  const updateAddress = useUpdateAddress(userId);

  const addresses = addressesQuery.data ?? [];
  const cart = cartQuery.data;

  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0];

  const selectedAddress = useNewAddress
    ? null
    : (addresses.find((address) => address.id === initialAddressId) ??
      defaultAddress ??
      null);

  const isBusy =
    isSubmitting ||
    createAddress.isPending ||
    updateAddress.isPending;

  const canContinue =
    Boolean(cart?.summary?.canCheckout) &&
    !addressesQuery.isError &&
    !cartQuery.isError;

  async function handleContinue(data) {
    if (actionLock.current || isBusy || !canContinue) {
      return;
    }

    actionLock.current = true;
    setIsSubmitting(true);

    try {
      let address = selectedAddress;

      if (address) {
        const hasChanges = Object.entries(data).some(
          ([key, value]) => address[key] !== value,
        );

        if (hasChanges) {
          address = await updateAddress.mutateAsync({
            id: address.id,
            data,
          });
        }
      } else {
        address = await createAddress.mutateAsync(data);
      }

      if (!address?.id) {
        throw new Error("Unable to select delivery address.");
      }

      router.push(
        `/checkout/payment?addressId=${encodeURIComponent(address.id)}`,
      );
    } finally {
      actionLock.current = false;
      setIsSubmitting(false);
    }
  }

  if (addressesQuery.isPending || cartQuery.isPending) {
    return <CheckoutSkeleton step={1} variant="delivery" label="Loading delivery details" />;
  }

  if (addressesQuery.isError || cartQuery.isError) {
    return (
      <CheckoutMessage>
        Unable to load checkout. Please refresh the page.
      </CheckoutMessage>
    );
  }

  if (!canContinue) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-4">
        <h2 className="text-xl font-semibold">
          Your cart is not ready for checkout
        </h2>

        <p className="text-sm text-slate-500 text-center">
          Review your cart items before continuing.
        </p>

        <Link
          href="/cart"
          className="bg-primary text-white px-6 py-3 rounded-lg text-sm"
        >
          Back to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface text-on-surface">
      <CheckoutPageHeading />

      <main className="content-frame py-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
          <section className="flex min-w-0 flex-col gap-6" aria-label="Shipping address">
            <DeliveryAddressForm
              key={selectedAddress?.id ?? "new"}
              initialData={selectedAddress}
              email={email}
              onSubmit={handleContinue}
              isPending={isSubmitting}
              disabled={isBusy || !canContinue}
            />
            {addresses.length > 0 && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setUseNewAddress((value) => !value)}
                className="self-start text-sm font-medium text-on-surface-variant underline underline-offset-2 hover:text-primary focus-visible:outline-focus disabled:opacity-50"
              >
                {useNewAddress ? "Use saved address" : "Enter a new address"}
              </button>
            )}
          </section>

          <CheckoutOrderSummary
            cart={cart}
            isPending={isSubmitting}
            disabled={isBusy || !canContinue}
          />
        </div>
      </main>
    </div>
  );
}
