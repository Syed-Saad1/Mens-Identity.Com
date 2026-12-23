import Link from "next/link";
import { Package } from "lucide-react";
import Image from "next/image";

const cardClass =
  "bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-3";

function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

export default function OrderReviewDetails({ preview, disabled = false }) {
  const { addressId, deliveryAddress, paymentMethod, items } = preview;

  const paymentHref = `/checkout/payment?addressId=${addressId}&paymentMethod=${paymentMethod}`;

  return (
    <section className="lg:col-span-8 flex flex-col gap-4 lg:gap-6">
      <div className="hidden lg:block">
        <h1 className="text-[32px] font-bold">Review Your Order</h1>

        <p className="text-sm text-slate-500 mt-1">
          Confirm your items, delivery address, and payment method before
          placing your order.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm lg:text-base">
              Delivery Address
            </h2>

            {!disabled && (
              <Link
                href={`/checkout/delivery?addressId=${addressId}`}
                className="text-xs font-medium text-orange-700 hover:underline"
              >
                <span className="hidden lg:inline">Change</span>

                <span className="lg:hidden">Edit</span>
              </Link>
            )}
          </div>

          <p className="text-sm font-medium">{deliveryAddress.fullName}</p>

          <p className="text-xs text-slate-500 wrap-break-word">
            {[
              deliveryAddress.addressLine,
              deliveryAddress.city,
              deliveryAddress.province,
              deliveryAddress.postalCode,
              deliveryAddress.country,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>

          <p className="text-xs font-mono tabular-nums">
            {deliveryAddress.phone}
          </p>
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm lg:text-base">
              Payment Method
            </h2>

            {!disabled && (
              <Link
                href={paymentHref}
                className="text-xs font-medium text-orange-700 hover:underline"
              >
                <span className="hidden lg:inline">Change</span>

                <span className="lg:hidden">Edit</span>
              </Link>
            )}
          </div>

          <p className="text-sm font-medium">
            {paymentMethod === "COD"
              ? "Cash on Delivery (COD)"
              : "Credit / Debit Card (Stripe)"}
          </p>

          <p className="text-xs text-slate-500">
            {paymentMethod === "COD"
              ? "Pay in cash upon delivery."
              : "You will be redirected to Stripe's secure checkout page after placing your order."}
          </p>
        </div>
      </div>

      <div className={cardClass}>
        <h2 className="font-semibold text-sm lg:text-base border-b border-slate-200 pb-3 lg:pb-4">
          <span className="hidden lg:inline">Items in Order</span>
          <span className="lg:hidden">Items</span> ({items.length})
        </h2>

        {items.map((item, index) => (
          <div
            key={item.variantId}
            className={`flex items-center justify-between gap-4 ${
              index !== items.length - 1
                ? "lg:border-b lg:border-slate-200 lg:pb-4"
                : ""
            }`}
          >
            <div className="hidden lg:flex items-center gap-4 min-w-0">
              {item.image ? (
                <Image
                  height={16}
                  width={16}
                  src={item.image}
                  alt={item.productName}
                  className="srounded-lg border border-slate-200 object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Package className="text-slate-400" />
                </div>
              )}

              <div className="min-w-0">
                <p className="font-semibold truncate">{item.productName}</p>

                <p className="text-xs text-slate-500">
                  {[item.color, item.size, `Qty ${item.quantity}`]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
            </div>

            <p className="lg:hidden text-xs">
              {item.quantity}× {item.productName}
            </p>

            <div className="text-right shrink-0">
              <p className="text-xs lg:text-sm font-semibold tabular-nums">
                {formatPrice(item.totalPrice)}
              </p>

              {item.discountPerUnit > 0 && (
                <p className="hidden lg:block text-xs text-slate-500 line-through tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
