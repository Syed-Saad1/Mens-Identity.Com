import CategoriesScreen from "@/features/category/screens/categories-screen";
import { requirePageRole } from "@/utils/auth/page-guard";

export const metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  await requirePageRole("ADMIN");

  return <CategoriesScreen />;
}
