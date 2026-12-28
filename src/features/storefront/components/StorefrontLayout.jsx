"use client";

import { usePathname } from "next/navigation";
import StorefrontChrome from "./StorefrontChrome";
import StorefrontFooter from "./StorefrontFooter";

export default function StorefrontLayout({ children }) {
  const pathname = usePathname();

  const isCheckout =
    pathname === "/checkout" || pathname.startsWith("/checkout/");

  if (isCheckout) {
    return children;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StorefrontChrome />

      <div className="flex-1">{children}</div>

      <StorefrontFooter />
    </div>
  );
}
