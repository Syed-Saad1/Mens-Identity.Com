export default function OrderCustomer({ order }) {
  const customer = order.user;
  const address = order.deliveryAddress;

  const formattedAddress = [
    address?.addressLine1,
    address?.addressLine2,
    address?.city,
    address?.province,
    address?.postalCode,
    address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  const contact = [customer?.email, address?.phone ?? customer?.phone]
    .filter(Boolean)
    .join(" • ");

  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg p-lg flex flex-col gap-xs"
    >
      <h2
        className="font-title text-title-md
          text-on-surface mb-xs"
      >
        Customer & Shipping
      </h2>

      <p className="font-label text-label-md text-on-surface">
        {customer?.name ?? "Customer unavailable"}
      </p>

      <p className="text-body-sm text-on-surface-variant wrap-break-word">
        {contact || "Contact information unavailable"}
      </p>

      {address?.fullName && (
        <p className="text-body-sm text-on-surface mt-xs">
          Recipient: {address.fullName}
        </p>
      )}

      <p className="text-body-sm text-on-surface-variant mt-xs">
        {formattedAddress || "Delivery address unavailable"}
      </p>

      {order.customerNote && (
        <div className="border-t border-outline-variant mt-sm pt-sm">
          <p className="font-label text-label-md">Customer Note</p>

          <p className="text-body-sm text-on-surface-variant mt-xs">
            {order.customerNote}
          </p>
        </div>
      )}
    </section>
  );
}
