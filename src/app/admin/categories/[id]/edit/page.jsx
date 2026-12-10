import { notFound } from "next/navigation";

import EditCategoryScreen from "@/features/category/screens/edit-category-screen";
import { requirePageRole } from "@/utils/auth/page-guard";

export const metadata = {
  title: "Edit Category",
};

export default async function EditCategoryPage({ params }) {
  await requirePageRole("ADMIN");

  const { id } = await params;

  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    notFound();
  }

  return <EditCategoryScreen id={id} />;
}
