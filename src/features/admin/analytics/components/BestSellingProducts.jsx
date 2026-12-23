import { formatPrice, formatNumber } from "../utils/analytics-display";

const columns = [
  { label: "Product", numeric: false },
  { label: "Category", numeric: false },
  { label: "Units Sold", numeric: true },
  { label: "Product Revenue", numeric: true },
];

export default function BestSellingProducts({ products = [] }) {
  return (
    <section className="min-w-0 bg-surface border border-outline-variant rounded-lg overflow-hidden">
      <div className="px-lg py-md border-b border-outline-variant">
        <h2 className="font-title text-title-md text-on-surface">
          Best-Selling Products
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-150 text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-background">
              {columns.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={`px-md py-sm font-label text-label-sm text-on-surface-variant ${
                    column.numeric ? "text-right" : ""
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant">
            {products.map((product, index) => (
              <tr key={product.productId ?? `historical-${index}`}>
                <td className="px-md py-sm font-label text-label-md text-on-surface">
                  {product.productName}
                </td>

                <td className="px-md py-sm text-body-sm text-on-surface-variant">
                  {product.categoryName}
                </td>

                <td className="px-md py-sm font-mono text-mono-sm text-on-surface text-right tabular-nums">
                  {formatNumber(product.unitsSold)}
                </td>

                <td className="px-md py-sm font-label text-label-md text-on-surface text-right tabular-nums whitespace-nowrap">
                  {formatPrice(product.revenue)}
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-lg text-center text-body-sm text-on-surface-variant"
                >
                  No completed product sales for this month.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
