"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, MapPin, Plus } from "lucide-react";

import AccountOrderLayout from "@/components/orders/AccountOrderLayout";
import CustomerOrderGuard, { OrderPageMessage } from "@/components/orders/CustomerOrderGuard";
import { useAddresses, useCreateAddress, useUpdateAddress } from "@/hooks/use-addresses";
import { SkeletonForm } from "@/components/ui/skeleton";

export default function AccountAddressScreen() {
  return (
    <CustomerOrderGuard redirectPath="/account/address">
      {(user) => <AddressContent key={user.id} userId={user.id} />}
    </CustomerOrderGuard>
  );
}

function AddressContent({ userId }) {
  const addressesQuery = useAddresses(userId);
  const createAddress = useCreateAddress(userId);
  const updateAddress = useUpdateAddress(userId);
  const [selectedId, setSelectedId] = useState(null);
  const [addingAddress, setAddingAddress] = useState(false);

  const addresses = addressesQuery.data ?? [];
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0] ?? null;
  const selectedAddress = addingAddress
    ? null
    : (addresses.find((address) => address.id === selectedId) ?? defaultAddress);
  const isPending = createAddress.isPending || updateAddress.isPending;

  async function saveAddress(data) {
    if (selectedAddress) {
      await updateAddress.mutateAsync({ id: selectedAddress.id, data });
      return;
    }

    const createdAddress = await createAddress.mutateAsync(data);
    if (createdAddress?.id) {
      setSelectedId(createdAddress.id);
      setAddingAddress(false);
    }
  }

  return (
    <div className="bg-surface text-on-surface">
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em]">My Account</h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">Men’s Identity</Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span aria-current="page">My Account</span>
          </nav>
        </div>
      </header>

      <AccountOrderLayout activeSection="address">
        <section className="flex min-w-0 flex-col gap-5" aria-labelledby="account-address-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="account-address-title" className="text-base font-semibold">Shipping Address</h2>
            {addresses.length > 0 && !addingAddress && (
              <button
                type="button"
                onClick={() => { setSelectedId(null); setAddingAddress(true); }}
                className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-on-surface-variant hover:text-on-surface focus-visible:outline-focus"
              >
                <Plus size={16} aria-hidden="true" /> Add address
              </button>
            )}
          </div>

          {addressesQuery.isPending ? (
            <SkeletonForm fields={5} label="Loading saved addresses" />
          ) : addressesQuery.isError ? (
            <OrderPageMessage onRetry={addressesQuery.refetch}>Unable to load your saved addresses.</OrderPageMessage>
          ) : (
            <>
              {addresses.length > 1 && !addingAddress && (
                <label className="flex max-w-lg flex-col gap-1 text-sm font-medium text-on-surface-variant">
                  Choose a saved address
                  <select
                    value={selectedAddress?.id ?? ""}
                    onChange={(event) => setSelectedId(event.target.value)}
                    className="min-h-11 rounded-md border border-input-border bg-surface px-3 text-sm text-on-surface focus-visible:outline-focus"
                  >
                    {addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {address.addressLine}, {address.city}{address.isDefault ? " · Default" : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {selectedAddress?.isDefault && !addingAddress && (
                <p className="text-xs font-medium text-on-surface-variant">Default delivery address</p>
              )}

              <AccountAddressForm
                key={addingAddress ? "new-address" : selectedAddress?.id ?? "new-address"}
                initialAddress={selectedAddress}
                isPending={isPending}
                onSubmit={saveAddress}
                onCancel={addingAddress ? () => setAddingAddress(false) : null}
              />
            </>
          )}
        </section>
      </AccountOrderLayout>
    </div>
  );
}

const provinces = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
];

const inputClass = "min-h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-on-surface focus-visible:outline-focus";

function AccountAddressForm({ initialAddress, isPending, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    fullName: initialAddress?.fullName ?? "",
    phone: initialAddress?.phone ?? "",
    addressLine: initialAddress?.addressLine ?? "",
    city: initialAddress?.city ?? "",
    province: initialAddress?.province ?? "",
    postalCode: initialAddress?.postalCode ?? "",
  });
  const [error, setError] = useState("");
  const isNewAddress = !initialAddress;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isPending) return;

    const fullName = form.fullName.trim();
    const phone = form.phone.replace(/[\s-]/g, "");
    const addressLine = form.addressLine.trim();
    const city = form.city.trim();
    const postalCode = form.postalCode.trim();
    const province = form.province;

    if (isNewAddress && fullName.length < 2) {
      setError("Enter the recipient’s full name.");
      return;
    }
    if (isNewAddress && !/^(?:\+92|0)3\d{9}$/.test(phone)) {
      setError("Enter a valid Pakistani mobile number.");
      return;
    }
    if (addressLine.length < 5 || city.length < 2 || !province) {
      setError("Enter a street address, city, and province.");
      return;
    }
    if (postalCode && !/^\d{5}$/.test(postalCode)) {
      setError("Postal code must contain 5 digits.");
      return;
    }
    if (initialAddress?.postalCode && !postalCode) {
      setError("Existing optional address details can’t be cleared here.");
      return;
    }

    const data = {
      fullName: initialAddress?.fullName ?? fullName,
      phone: initialAddress?.phone ?? phone,
      addressLine,
      city,
      province,
      country: "Pakistan",
      ...(postalCode ? { postalCode } : {}),
      ...(initialAddress?.landmark ? { landmark: initialAddress.landmark } : {}),
    };

    try {
      await onSubmit(data);
    } catch (submitError) {
      setError(submitError.response?.data?.message || "We couldn’t save this address. Check the details and try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-[536px] flex-col gap-4">
      {isNewAddress && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full name" name="fullName" value={form.fullName} onChange={updateField} autoComplete="name" maxLength={100} />
          <Field label="Phone number" name="phone" value={form.phone} onChange={updateField} autoComplete="tel" inputMode="tel" maxLength={20} />
        </div>
      )}
      <Field label="Street Address" name="addressLine" value={form.addressLine} onChange={updateField} autoComplete="street-address" maxLength={300} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="City" name="city" value={form.city} onChange={updateField} autoComplete="address-level2" maxLength={100} />
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium leading-5 text-on-surface-variant">State / Province</span>
          <select name="province" value={form.province} onChange={updateField} required className={inputClass} autoComplete="address-level1">
            <option value="">Select province</option>
            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
        </label>
        <Field label="Zip Code" name="postalCode" value={form.postalCode} onChange={updateField} autoComplete="postal-code" inputMode="numeric" maxLength={5} required={false} />
        <Field label="Country" name="country" value="Pakistan" readOnly />
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={isPending} className="inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:bg-on-surface focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60">
          {isPending ? "Saving…" : "Save Changes"}
        </button>
        {onCancel && <button type="button" onClick={onCancel} disabled={isPending} className="min-h-11 px-3 text-sm font-medium text-on-surface-variant underline underline-offset-2 focus-visible:outline-focus">Cancel</button>}
        {initialAddress && <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant"><MapPin size={13} aria-hidden="true" /> Saved to your account</span>}
      </div>
    </form>
  );
}

function Field({ label, name, value, onChange, required = true, ...inputProps }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium leading-5 text-on-surface-variant">{label}</span>
      <input name={name} value={value} onChange={onChange} required={required} className={inputClass} {...inputProps} />
    </label>
  );
}
