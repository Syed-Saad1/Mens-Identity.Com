"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  useAddresses,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
} from "@/hooks/use-addresses";

import CheckoutHeader from "./CheckoutHeader";
import SavedAddressList from "./SavedAddressList";
import DeliveryAddressForm from "./DeliveryAddressForm";
import CheckoutOrderSummary from "./CheckoutOrderSummary";
import { useCart } from "@/features/cart/hooks/use-cart";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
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
    return <CheckoutMessage>Loading checkout...</CheckoutMessage>;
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
function DeliveryContent({ userId, initialAddressId }) {
  const router = useRouter();

  const [selection, setSelection] = useState(initialAddressId ?? null);
  const [formVersion, setFormVersion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const actionLock = useRef(false);

  const addressesQuery = useAddresses(userId);
  const cartQuery = useCart(userId);

  const createAddress = useCreateAddress(userId);
  const updateAddress = useUpdateAddress(userId);
  const deleteAddress = useDeleteAddress(userId);
  const setDefaultAddress = useSetDefaultAddress(userId);

  const addresses = addressesQuery.data ?? [];
  const cart = cartQuery.data;

  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0];

  const selectedAddress =
    selection === "new"
      ? null
      : (addresses.find((address) => address.id === selection) ??
        defaultAddress ??
        null);

  const isBusy =
    isSubmitting ||
    createAddress.isPending ||
    updateAddress.isPending ||
    deleteAddress.isPending ||
    setDefaultAddress.isPending;

  const canContinue =
    Boolean(cart?.summary?.canCheckout) &&
    !addressesQuery.isError &&
    !cartQuery.isError;

  function handleSelectAddress(id) {
    if (actionLock.current) return;

    setSelection(id);
    setFormVersion((previous) => previous + 1);
  }

  function handleAddNew() {
    if (actionLock.current) return;

    setSelection("new");
    setFormVersion((previous) => previous + 1);
  }

  async function handleDeleteAddress(id) {
    if (actionLock.current || isBusy) return;

    if (!window.confirm("Remove this saved address?")) {
      return;
    }

    actionLock.current = true;

    try {
      await deleteAddress.mutateAsync(id);

      if (selectedAddress?.id === id) {
        setSelection(null);
        setFormVersion((previous) => previous + 1);
      }
    } catch {
      // Error toast is handled by the mutation hook.
    } finally {
      actionLock.current = false;
    }
  }

  async function handleSetDefault(id) {
    if (actionLock.current || isBusy) return;

    actionLock.current = true;

    try {
      await setDefaultAddress.mutateAsync(id);
    } catch {
      // Error toast is handled by the mutation hook.
    } finally {
      actionLock.current = false;
    }
  }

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

      setSelection(address.id);

      router.push(
        `/checkout/payment?addressId=${encodeURIComponent(address.id)}`,
      );
    } finally {
      actionLock.current = false;
      setIsSubmitting(false);
    }
  }

  if (addressesQuery.isPending || cartQuery.isPending) {
    return <CheckoutMessage>Loading delivery details...</CheckoutMessage>;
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
    <div className="min-h-screen bg-background text-[#111827]">
      <CheckoutHeader step={1} total={cart.summary.total} />

      <main className="max-w-7xl w-full mx-auto px-4 lg:px-8 py-4 lg:py-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          <section className="lg:col-span-8 flex flex-col gap-4 lg:gap-6">
            <div className="hidden lg:block">
              <h1 className="text-[32px] font-bold">Delivery Details</h1>

              <p className="text-sm text-slate-500 mt-1">
                Select a saved address or enter a new shipping destination in
                Pakistan.
              </p>
            </div>

            <SavedAddressList
              addresses={addresses}
              selectedAddressId={selectedAddress?.id}
              onSelect={handleSelectAddress}
              onAddNew={handleAddNew}
              onDelete={handleDeleteAddress}
              onSetDefault={handleSetDefault}
              disabled={isBusy}
            />

            <DeliveryAddressForm
              key={`${selectedAddress?.id ?? "new"}-${formVersion}`}
              initialData={selectedAddress}
              onSubmit={handleContinue}
              isPending={isSubmitting}
              disabled={isBusy || !canContinue}
            />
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
