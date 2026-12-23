import { formatAddress, formatPrice } from "../utils/customer-display";

const cardClassName = `
  bg-surface border border-outline-variant
  rounded-lg p-lg flex flex-col gap-xs min-w-0
`;

const labelClassName = `
  font-label text-label-sm text-on-surface-variant
`;

export default function CustomerProfile({ customer }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
      <section className={cardClassName}>
        <span className={labelClassName}>Contact</span>

        <p className="text-body-md text-on-surface break-all">
          {customer.email}
        </p>

        <p
          className="font-mono text-mono-sm
            text-on-surface tabular-nums"
        >
          {customer.phone ?? "Not provided"}
        </p>
      </section>

      <section className={cardClassName}>
        <span className={labelClassName}>Default Address</span>

        <p className="text-body-sm text-on-surface">
          {formatAddress(customer.defaultAddress)}
        </p>
      </section>

      <section className={cardClassName}>
        <span className={labelClassName}>Lifetime Value</span>

        <p
          className="font-headline text-headline-md
            text-on-surface tabular-nums"
        >
          {formatPrice(customer.statistics?.totalSpent)}
        </p>

        <p
          className="text-body-sm text-on-surface-variant
            tabular-nums"
        >
          {customer.totalOrders} orders placed
        </p>
      </section>
    </div>
  );
}
