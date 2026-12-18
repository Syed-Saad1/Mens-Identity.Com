"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Package,
  LayoutDashboard,
  ChartNoAxesColumn,
  ShoppingCart,
  CreditCard,
  Warehouse,
  Layers,
  Tags,
  Users,
  History,
} from "lucide-react";

const ADMIN_NAVIGATION = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    enabled: false,
  },
  {
    label: "Sales Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesColumn,
    enabled: false,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
    enabled: false,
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
    label: "Inventory",
    href: "/admin/inventory",
    icon: Warehouse,
    enabled: false,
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
    label: "Discounts",
    href: "/admin/discounts",
    icon: Tags,
    enabled: false,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    enabled: false,
  },
  {
    label: "Audit Logs",
    href: "/admin/audit-logs",
    icon: History,
    enabled: false,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-outline-variant bg-surface lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:border-r lg:border-b-0">
      {/* Brand */}
      <div className="flex items-center gap-2 border-b border-outline-variant px-6 py-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
          <Package className="size-5" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-on-surface">Product</h2>

          <p className="text-xs font-semibold text-on-surface-variant">
            Admin Console
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto"
      >
        {ADMIN_NAVIGATION.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

          const baseClass =
            "flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors";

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
                  ? "bg-primary text-white"
                  : "text-on-surface-variant hover:bg-background hover:text-on-surface"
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
