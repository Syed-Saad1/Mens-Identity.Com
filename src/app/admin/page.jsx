import DashboardClient from "@/features/admin/analytics/components/DashboardClient";

export const metadata = {
  title: "Operations Dashboard",
  description: "Product admin operations dashboard",
};

export default async function AdminDashboardPage() {
  return <DashboardClient />;
}
