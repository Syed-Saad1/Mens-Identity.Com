"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Package,
  LayoutDashboard,
  ChartNoAxesColumn,
  ShoppingCart,
  CreditCard,
  Layers,
  Users,
  Star,
} from "lucide-react";
import BrandMark from "@/components/layout/BrandMark";

const ADMIN_NAVIGATION = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    label: "Sales Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesColumn,
    enabled: true,
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
    enabled: true,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    enabled: true,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
    enabled: true,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Layers,
    enabled: true,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    enabled: true,
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: Star,
    enabled: true,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-outline-variant bg-white lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:border-r lg:border-b-0 lg:border-[#253745] lg:bg-[#11212d]">
      {}
      <div className="hidden flex-col gap-1 border-b border-outline-variant px-6 py-5 lg:flex lg:border-[#253745]">
        <BrandMark inverse />
        <p className="pl-[46px] text-xs font-semibold text-[#ccd0cf]">Operations workspace</p>
      </div>

      {}
      <nav
        aria-label="Admin navigation"
        className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:p-3"
      >
        {ADMIN_NAVIGATION.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

          const baseClass =
            "flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors lg:px-4";

          if (!item.enabled) {
            return (
              <span
                key={item.href}
                aria-disabled="true"
                title="Coming soon"
                className={`${baseClass} cursor-not-allowed text-on-surface-variant opacity-50`}
              >
                <Icon className="size-4.5" />

                {item.label}
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`${baseClass} ${
                isActive
                  ? "bg-primary text-white lg:bg-white lg:text-primary"
                  : "text-on-surface-variant hover:bg-background hover:text-on-surface lg:text-[#ccd0cf] lg:hover:bg-[#253745] lg:hover:text-white"
              }`}
            >
              <Icon className="size-4.5" />

              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
