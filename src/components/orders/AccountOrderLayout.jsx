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
    <main className="max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
          <div className="hidden lg:block border-b border-slate-200 pb-4">
            <p className="font-semibold wrap-break-word">{user.name}</p>

            <p className="text-xs text-slate-500 break-all">{user.email}</p>
          </div>

          <nav
            aria-label="Account navigation"
            className="flex lg:flex-col gap-1 overflow-x-auto"
          >
            {accountLinks.map((item) => {
              const Icon = item.icon;

              const className =
                "flex items-center gap-3 px-3 py-3 rounded-lg text-sm whitespace-nowrap";

              return item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current="page"
                  className={`${className} bg-slate-100 text-primary font-semibold`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              ) : (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className={`${className} text-slate-400`}
                >
                  <Icon size={18} />
                  {item.label}
                </span>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </main>
  );
}
