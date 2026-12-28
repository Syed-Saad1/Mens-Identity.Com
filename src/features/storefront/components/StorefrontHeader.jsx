"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  CircleUserRound,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";

import AnnouncementBar from "./AnnouncementBar";
import MobileNavigation from "./MobileNavigation";
import { usePublicCategories } from "../hooks/use-storefront";

const navigationLinkClass =
  "whitespace-nowrap text-sm font-medium text-on-surface-variant hover:text-primary focus-visible:outline-focus";
const menuLinkClass =
  "block rounded-sm px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary focus-visible:outline-focus";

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
      className={`relative min-w-0 ${className}`}
    >
      <Search
        size={18}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
      />
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        maxLength={100}
        className="h-11 w-full rounded-md border border-input-border bg-surface pl-11 pr-control-x text-sm text-on-surface placeholder:text-text-muted outline-none transition-colors focus-visible:outline-focus"
      />
    </form>
  );
}

export default function StorefrontHeader({
  cartCount = 0,
  onCartClick,
  accountHref = "/orders",
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const categoriesRef = useRef(null);
  const categoriesButtonRef = useRef(null);
  const categoryQuery = usePublicCategories();
  const closeMobileNavigation = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!categoriesOpen) return;

    function handlePointerDown(event) {
      if (!categoriesRef.current?.contains(event.target)) {
        setCategoriesOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setCategoriesOpen(false);
        categoriesButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [categoriesOpen]);

  function handleCartClick() {
    closeMobileNavigation();
    onCartClick?.();
  }

  const cartContent = (
    <>
      <ShoppingCart size={19} aria-hidden="true" />
      {cartCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-5 text-on-primary">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <header className="border-b border-outline-variant bg-surface">
          <div className="content-frame grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 py-3 lg:h-20 lg:grid-cols-[auto_minmax(0,1fr)_200px_auto] lg:gap-x-6 lg:py-0 xl:grid-cols-[auto_minmax(0,1fr)_256px_auto] xl:gap-x-8">
            <Link
              href="/"
              onClick={closeMobileNavigation}
              aria-label="Men’s Identity home"
              className="col-start-1 row-start-1 whitespace-nowrap font-display text-xl font-bold tracking-[-0.04em] text-on-surface"
            >
              Men’s Identity
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden min-w-0 items-center gap-6 lg:col-start-2 lg:row-start-1 lg:flex xl:gap-8"
            >
              <Link href="/" className={navigationLinkClass}>
                Home
              </Link>
              <div ref={categoriesRef} className="relative">
                <button
                  ref={categoriesButtonRef}
                  type="button"
                  aria-expanded={categoriesOpen}
                  aria-controls="header-categories-menu"
                  onClick={() => setCategoriesOpen((open) => !open)}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-sm font-medium text-on-surface-variant hover:text-primary focus-visible:outline-focus"
                >
                  Categories
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={categoriesOpen ? "rotate-180" : ""}
                  />
                </button>
                <div
                  id="header-categories-menu"
                  hidden={!categoriesOpen}
                  className="absolute left-0 top-full z-50 max-h-[70vh] w-60 overflow-y-auto rounded-md border border-outline-variant bg-surface p-2 shadow-lg"
                >
                  <Link
                    href="/#categories"
                    onClick={() => setCategoriesOpen(false)}
                    className={menuLinkClass}
                  >
                    Browse categories
                  </Link>
                  <Link
                    href="/products"
                    onClick={() => setCategoriesOpen(false)}
                    className={menuLinkClass}
                  >
                    Shop all
                  </Link>
                  {categoryQuery.isLoading ? (
                    <p role="status" className="px-3 py-2.5 text-sm text-on-surface-variant">
                      Loading categories…
                    </p>
                  ) : categoryQuery.isError ? (
                    <p role="status" className="px-3 py-2.5 text-sm text-on-surface-variant">
                      Categories are unavailable.
                    </p>
                  ) : categoryQuery.data?.length === 0 ? (
                    <p className="px-3 py-2.5 text-sm text-on-surface-variant">
                      No categories are available right now.
                    </p>
                  ) : (
                    (categoryQuery.data ?? []).map((category) => (
                      <Link
                        key={category.id}
                        href={`/products?category=${encodeURIComponent(category.slug)}`}
                        onClick={() => setCategoriesOpen(false)}
                        className={menuLinkClass}
                      >
                        {category.name}
                      </Link>
                    ))
                  )}
                  <div className="my-1 border-t border-outline-variant" />
                  <Link
                    href="/#new-arrivals"
                    onClick={() => setCategoriesOpen(false)}
                    className={menuLinkClass}
                  >
                    New arrivals
                  </Link>
                  <Link
                    href="/#discounted"
                    onClick={() => setCategoriesOpen(false)}
                    className={menuLinkClass}
                  >
                    Sale
                  </Link>
                </div>
              </div>
              <Link href="/about" className={navigationLinkClass}>
                About
              </Link>
              <Link href="/contact" className={navigationLinkClass}>
                Contact
              </Link>
            </nav>

            <SearchForm className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-3 lg:row-start-1" />

            <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 lg:col-start-4 lg:gap-2">
              <button
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen((value) => !value)}
                className="inline-flex size-11 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-focus lg:hidden"
              >
                {menuOpen ? (
                  <X size={20} aria-hidden="true" />
                ) : (
                  <Menu size={20} aria-hidden="true" />
                )}
              </button>

              <Link
                href={accountHref}
                aria-label="My account"
                className="inline-flex size-11 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-focus"
              >
                <CircleUserRound size={19} aria-hidden="true" />
                <span className="sr-only">Account</span>
              </Link>

              {onCartClick ? (
                <button
                  type="button"
                  onClick={handleCartClick}
                  aria-label={`Shopping cart with ${cartCount} items`}
                  className="relative inline-flex size-11 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary focus-visible:outline-focus"
                >
                  {cartContent}
                </button>
              ) : (
                <Link
                  href="/cart"
                  aria-label={`Shopping cart with ${cartCount} items`}
                  className="relative inline-flex size-11 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary focus-visible:outline-focus"
                >
                  {cartContent}
                </Link>
              )}
            </div>
          </div>
        </header>
      </div>

      <MobileNavigation
        open={menuOpen}
        categories={categoryQuery.data ?? []}
        isLoading={categoryQuery.isLoading}
        isError={categoryQuery.isError}
        onClose={closeMobileNavigation}
      />
    </>
  );
}
