import Link from "next/link";

import {
  LayoutDashboard,
  UserRound,
  Package,
  MapPin,
  Lock,
  LogOut,
} from "lucide-react";

const accountLinks = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Profile", icon: UserRound },
  { label: "My Orders", icon: Package, href: "/orders" },
  { label: "Saved Addresses", icon: MapPin },
  { label: "Security", icon: Lock },
  { label: "Sign Out", icon: LogOut },
];

export default function AccountOrderLayout({ user, children }) {
  return (
    <main className="page-frame">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-white p-3 lg:col-span-3 lg:p-4">
          <div className="hidden border-b border-outline-variant pb-4 lg:block">
            <p className="font-semibold wrap-break-word">{user.name}</p>

            <p className="break-all text-xs text-on-surface-variant">{user.email}</p>
          </div>

          <nav
            aria-label="Account navigation"
            className="flex gap-1 overflow-x-auto lg:flex-col"
          >
            {accountLinks.map((item) => {
              const Icon = item.icon;

              const className =
                "flex min-h-11 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-3 text-sm";

              return item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current="page"
                  className={`${className} bg-primary text-white font-semibold`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              ) : (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className={`${className} text-on-surface-variant`}
                >
                  <Icon size={18} />
                  {item.label}
                </span>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </main>
  );
}
