import Link from "next/link";

import {
  Package,
  MapPin,
  UserRound,
  Heart,
} from "lucide-react";
import { LogoutButton } from "@/components/ui/logout-button";

const accountLinks = [
  { id: "orders", label: "Orders", icon: Package, href: "/orders" },
  { id: "wishlist", label: "Wishlist", icon: Heart, href: "/account/wishlist" },
  { id: "address", label: "Address", icon: MapPin, href: "/account/address" },
  { id: "account", label: "Account Detail", icon: UserRound, href: "/account" },
];

export default function AccountOrderLayout({ activeSection = "orders", children }) {
  return (
    <div className="content-frame py-8 sm:py-10">
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 border-b border-divider pb-4 lg:min-h-[440px] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-7">
          <nav
            aria-label="Account navigation"
            className="flex gap-1 overflow-x-auto lg:flex-col"
          >
            {accountLinks.map((item) => {
              const Icon = item.icon;
              const className =
                "flex min-h-10 shrink-0 items-center gap-3 whitespace-nowrap rounded-sm px-3 py-2 text-sm";
              const isActive = item.id === activeSection;

              return item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`${className} ${isActive ? "bg-surface-container-low font-medium text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </Link>
              ) : (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className={`${className} text-on-surface-variant`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </span>
              );
            })}
            <LogoutButton className="inline-flex min-h-10 w-auto shrink-0 items-center justify-start gap-3 whitespace-nowrap rounded-sm border-0 bg-transparent px-3 py-2 text-sm font-normal text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 lg:w-full" />
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
