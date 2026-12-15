"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

const provinces = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
];

const inputClass =
  "w-full min-h-[44px] px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none";

function AddressField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = true,
  ...props
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={inputClass}
        {...props}
      />
    </label>
  );
}

export default function DeliveryAddressForm({
  initialData,
  onSubmit,
  isPending,
  disabled,
}) {
  const [form, setForm] = useState({
    fullName: initialData?.fullName ?? "",
    phone: initialData?.phone ?? "",
    addressLine: initialData?.addressLine ?? "",
    city: initialData?.city ?? "",
    province: initialData?.province ?? "",
    postalCode: initialData?.postalCode ?? "",
    landmark: initialData?.landmark ?? "",
  });

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (disabled || isPending) return;

    const data = {
      fullName: form.fullName.trim(),
      phone: form.phone.replace(/[\s-]/g, ""),
      addressLine: form.addressLine.trim(),
      city: form.city.trim(),
      province: form.province,
      country: "Pakistan",
    };

    const postalCode = form.postalCode.trim();
    const landmark = form.landmark.trim();

    if (postalCode) {
      data.postalCode = postalCode;
    }

    if (landmark) {
      data.landmark = landmark;
    }

    if (!/^(?:\+92|0)3\d{9}$/.test(data.phone)) {
      setError("Enter a valid Pakistani mobile number.");
      return;
    }

    if (
      data.fullName.length < 2 ||
      data.addressLine.length < 5 ||
      data.city.length < 2 ||
      !data.province
    ) {
      setError("Please enter valid delivery details.");
      return;
    }

    if (postalCode && !/^\d{5}$/.test(postalCode)) {
      setError("Postal code must contain 5 digits.");
      return;
    }
    if (
      (initialData?.postalCode && !postalCode) ||
      (initialData?.landmark && !landmark)
    ) {
      setError(
        "Existing optional details cannot be cleared yet. You can update them or create a new address.",
      );
      return;
    }

    try {
      await onSubmit(data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to save delivery details.",
      );
    }
  }

  return (
    <form
      id="delivery-address-form"
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-4 lg:gap-6"
    >
      <h2 className="font-semibold border-b border-slate-200 pb-4">
        <span className="hidden lg:inline">Recipient &amp; Address</span>

        <span className="lg:hidden">Shipping Details</span>
      </h2>

      <fieldset
        disabled={isPending || disabled}
        className="flex flex-col gap-4 min-w-0"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AddressField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            autoComplete="name"
            maxLength={100}
          />

          <AddressField
            label="Phone Number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="03001234567"
            autoComplete="tel"
            maxLength={20}
          />
        </div>

        <AddressField
          label="Street Address"
          name="addressLine"
          value={form.addressLine}
          onChange={handleChange}
          autoComplete="street-address"
          maxLength={300}
        />

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          <AddressField
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
            maxLength={100}
          />

          <label className="flex flex-col gap-1 col-span-2 order-last lg:col-span-1 lg:order-0">
            <span className="text-sm font-medium">Province</span>

            <select
              name="province"
              value={form.province}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select Province</option>

              {provinces.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </label>

          <AddressField
            label="Postal Code"
            name="postalCode"
            value={form.postalCode}
            onChange={handleChange}
            required={false}
            inputMode="numeric"
            maxLength={5}
          />
        </div>

        <AddressField
          label="Landmark (Optional)"
          name="landmark"
          value={form.landmark}
          onChange={handleChange}
          required={false}
          maxLength={200}
        />
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Desktop Continue Button */}
      <div className="hidden lg:flex justify-end border-t border-slate-200 pt-4">
        <button
          type="submit"
          disabled={isPending || disabled}
          className="min-h-11 px-6 bg-primary text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Continue to Payment"}

          <ArrowRight size={18} />
        </button>
      </div>
    </form>
  );
}
