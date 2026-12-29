import StorefrontLayout from "@/features/storefront/components/StorefrontLayout";

export default function StoreLayout({ children }) {
  return (
    <div>
      {" "}
      <StorefrontLayout>{children}</StorefrontLayout>
    </div>
  );
}
