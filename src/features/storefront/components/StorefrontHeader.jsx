"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Package, Search, UserRound, ShoppingBag, Menu, X, Truck } from "lucide-react";

import { STOREFRONT_NAVIGATION } from "@/constants/storefront.constants";

function SearchForm({ className = "" }) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  function handleSearch(event) {
    event.preventDefault();

    const value = search.trim();

    router.push(
      value ? `/products?search=${encodeURIComponent(value)}` : "/products",
    );
  }

  return (
    <form
      role="search"
      onSubmit={handleSearch}
      className={`relative ${className}`}
    >
      <Search
        size={18}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
      />

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search earbuds, power banks, kettles..."
        aria-label="Search products"
        maxLength={100}
        className="h-10 w-full rounded border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-primary focus:bg-white"
      />
    </form>
  );
}

export default function StorefrontHeader({
  cartCount = 0,
  onCartClick,
  accountHref = "/orders",
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const cartClassName =
    "relative inline-flex h-10 items-center justify-center gap-2 rounded bg-primary px-3 text-white hover:opacity-90";

  const cartContent = (
    <>
      <ShoppingBag size={20} />

      <span className="hidden xl:inline text-sm font-medium">Cart</span>

      {cartCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-white/95 backdrop-blur-md">
      <div className="flex min-h-8 items-center justify-center gap-2 bg-primary px-3 text-center text-[11px] font-medium tracking-wide text-white sm:text-xs">
        <Truck size={14} aria-hidden="true" />
        <span>Flat Rs. 360 delivery nationwide · Cash on Delivery available</span>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-3 lg:px-8">
        <div className="flex items-center justify-between gap-3 lg:gap-6">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex size-10 items-center justify-center rounded border border-slate-200 lg:hidden"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2"
            >
              <div className="flex size-8 items-center justify-center rounded bg-primary text-white lg:size-9">
                <Package size={20} />
              </div>

              <span className="text-lg font-bold tracking-tight text-primary lg:text-xl">
                Product
              </span>
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden shrink-0 items-center gap-5 lg:flex"
          >
            {STOREFRONT_NAVIGATION.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap text-sm font-medium transition-colors hover:text-accent ${
                  pathname === item.href ? "text-accent" : "text-slate-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <SearchForm className="hidden min-w-0 max-w-md flex-1 md:block" />

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={accountHref}
              aria-label="My account"
              className="inline-flex h-10 items-center justify-center gap-2 rounded border border-slate-200 px-3 text-primary hover:bg-slate-50"
            >
              <UserRound size={20} />

              <span className="hidden xl:inline text-sm font-medium">
                Account
              </span>
            </Link>

            {onCartClick ? (
              <button
                type="button"
                onClick={onCartClick}
                aria-label={`Shopping cart with ${cartCount} items`}
                className={cartClassName}
              >
                {cartContent}
              </button>
            ) : (
              <Link
                href="/cart"
                aria-label={`Shopping cart with ${cartCount} items`}
                className={cartClassName}
              >
                {cartContent}
              </Link>
            )}
          </div>
        </div>

        <SearchForm className="mt-3 md:hidden" />

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mt-3 flex flex-col border-t border-slate-200 pt-2 lg:hidden"
          >
            {STOREFRONT_NAVIGATION.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-accent"
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="rounded px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Contact & Support
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
