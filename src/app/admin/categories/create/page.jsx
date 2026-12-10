import CreateCategoryScreen from "@/features/category/screens/create-category-screen";
import { requirePageRole } from "@/utils/auth/page-guard";

export const metadata = {
  title: "Create Category",
};

export default async function CreateCategoryPage() {
  await requirePageRole("ADMIN");

  return <CreateCategoryScreen />;
}
