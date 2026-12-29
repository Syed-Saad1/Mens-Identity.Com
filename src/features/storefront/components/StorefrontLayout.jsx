"use client";

import { usePathname } from "next/navigation";
import StorefrontChrome from "./StorefrontChrome";
import StorefrontFooter from "./StorefrontFooter";

export default function StorefrontLayout({ children }) {
  const pathname = usePathname();

  const isCheckout =
    pathname === "/checkout" || pathname.startsWith("/checkout/");
  const usesStorefrontShell =
    pathname === "/checkout/delivery" || pathname === "/checkout/success";
  const usesCheckoutFooter =
    pathname === "/checkout/payment" || pathname === "/checkout/review";

  if (isCheckout && !usesStorefrontShell) {
    if (usesCheckoutFooter) {
      return (
        <div className="flex min-h-screen flex-col bg-background">
          <div className="flex-1">{children}</div>
          <StorefrontFooter showNewsletter={false} />
        </div>
      );
    }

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
