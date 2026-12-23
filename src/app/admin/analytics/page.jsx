import SalesAnalyticsClient from "@/features/admin/analytics/components/SalesAnalyticsClient";

export const metadata = {
  title: "Sales & Payment Analytics",
  description: "Product monthly sales analytics",
};

export default function AdminSalesAnalyticsPage() {
  return <SalesAnalyticsClient />;
}
