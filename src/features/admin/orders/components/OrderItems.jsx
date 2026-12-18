const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString("en-PK")}`;

export default function OrderItems({ items = [] }) {
  return (
    <section
      className="bg-surface border border-outline-variant
        rounded-lg overflow-hidden"
    >
      <div className="px-lg py-md border-b border-outline-variant">
        <h2 className="font-title text-title-md text-on-surface">
          Line Items ({items.length})
        </h2>
      </div>

      <div className="divide-y divide-outline-variant">
        {items.length === 0 && (
          <p className="p-md text-body-sm text-on-surface-variant">
            No order items available.
          </p>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className="p-md flex items-center
              justify-between gap-md"
          >
            <div className="min-w-0">
              <p
                className="font-label text-label-md
                  text-on-surface wrap-break-word"
              >
                {item.productName}
                {item.variantName && ` • ${item.variantName}`}
              </p>

              <p
                className="font-mono text-mono-sm
                  text-on-surface-variant wrap-break-word"
              >
                SKU: {item.sku} • Qty: {item.quantity}
              </p>
            </div>

            <span
              className="font-label text-label-md
                text-on-surface tabular-nums
                whitespace-nowrap"
            >
              {formatPrice(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
