import Link from "next/link";

import CustomerVerificationBadge from "./CustomerVerificationBadge";
import CustomerStatusBadge from "./CustomerStatusBadge";
import { formatPrice } from "../utils/customer-display";

const HEADERS = [
  "Customer",
  "Phone & City",
  "Email OTP",
  "Orders",
  "Total Spent",
];

export default function CustomerTable({ customers = [] }) {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-190
          text-left border-collapse"
      >
        <thead>
          <tr
            className="border-b border-outline-variant
              bg-background"
          >
            {HEADERS.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={`px-md py-sm font-label
                  text-label-sm text-on-surface-variant
                  whitespace-nowrap
                  ${index >= 3 ? "text-right" : ""}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-outline-variant">
          {!customers.length && (
            <tr>
              <td
                colSpan={5}
                className="px-md py-2xl text-center
                  text-body-sm text-on-surface-variant"
              >
                <div className="mt-xs">
                  <CustomerStatusBadge status={customers.status} />
                </div>
                No customers found.
              </td>
            </tr>
          )}

          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-background">
              <td className="px-md py-md">
                <Link
                  href={`/admin/customers/${customer.id}`}
                  className="font-label text-label-md
                    text-on-surface hover:underline"
                >
                  {customer.name}
                </Link>

                <p className="text-body-sm text-on-surface-variant">
                  {customer.email}
                </p>
              </td>

              <td className="px-md py-md">
                <p
                  className="font-mono text-mono-sm
                    text-on-surface tabular-nums"
                >
                  {customer.phone ?? "Not provided"}
                </p>

                <p className="text-body-sm text-on-surface-variant">
                  {customer.city ?? "City unavailable"}
                </p>
              </td>

              <td className="px-md py-md">
                <CustomerVerificationBadge
                  verified={customer.isEmailVerified}
                />
              </td>

              <td
                className="px-md py-md font-mono
                  text-mono-sm text-on-surface
                  text-right tabular-nums"
              >
                {customer.totalOrders}
              </td>

              <td
                className="px-md py-md font-label
                  text-label-md text-on-surface
                  text-right tabular-nums whitespace-nowrap"
              >
                {formatPrice(customer.totalSpent)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
