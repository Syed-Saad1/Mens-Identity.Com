import DashboardClient from "@/features/admin/analytics/components/DashboardClient";

export const metadata = {
  title: "Admin Dashboard | Men’s Identity",
  description: "Men’s Identity admin dashboard",
};

export default async function AdminDashboardPage() {
  return <DashboardClient />;
}
