"use client";

import { useState } from "react";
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
  Plus,
  Minus,
} from "lucide-react";

const ADMIN_NAVIGATION = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: Star,
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
];

const EXTRA_NAVIGATION = [
  {
    label: "Sales Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesColumn,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Layers,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [extrasOpen, setExtrasOpen] = useState(
    () => EXTRA_NAVIGATION.some((item) => pathname.startsWith(item.href)),
  );

  const baseClass =
    "flex min-h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  function renderLink(item) {
    const Icon = item.icon;
    const isActive =
      pathname === item.href ||
      (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={`${baseClass} ${
          isActive
            ? "bg-background text-on-surface"
            : "text-on-surface-variant hover:bg-background hover:text-on-surface"
        }`}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {item.label}
      </Link>
    );
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-outline-variant bg-white lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:border-r lg:border-b-0">
      <div className="flex items-center border-b border-outline-variant px-4 py-4 lg:min-h-20 lg:px-5">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold tracking-tight text-on-surface">
            Men’s Identity
          </p>
          <p className="mt-0.5 text-xs text-on-surface-variant">Admin</p>
        </div>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:p-3"
      >
        {ADMIN_NAVIGATION.map(renderLink)}

        <div className="mx-2 my-2 border-l border-outline-variant lg:mx-0 lg:my-3 lg:border-l-0 lg:border-t" />

        <button
          type="button"
          aria-expanded={extrasOpen}
          aria-controls="admin-extras-navigation"
          onClick={() => setExtrasOpen((open) => !open)}
          className={`${baseClass} w-auto justify-between text-on-surface-variant hover:bg-background hover:text-on-surface lg:w-full`}
        >
          <span className="flex items-center gap-2.5">
            {extrasOpen ? (
              <Minus className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Plus className="size-4 shrink-0" aria-hidden="true" />
            )}
            Extras
          </span>
        </button>

        {extrasOpen && (
          <div
            id="admin-extras-navigation"
            className="flex gap-1 lg:flex-col lg:pl-3"
          >
            {EXTRA_NAVIGATION.map(renderLink)}
          </div>
        )}
      </nav>
    </aside>
  );
}
