"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { STOREFRONT_NAVIGATION } from "@/constants/storefront.constants";
import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";

function categoryHref(slug) {
  return `/products?category=${encodeURIComponent(slug)}`;
}

export default function MobileNavigation({
  open,
  categories = [],
  isLoading = false,
  isError = false,
  onClose,
}) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 h-full w-full bg-primary/45"
      />

      <section
        ref={dialogRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-navigation-title"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-y-auto bg-surface text-on-surface shadow-xl"
      >
        <header className="flex min-h-16 items-center justify-between border-b border-outline-variant px-5">
          <h2 id="mobile-navigation-title" className="font-title text-title-lg">
            Menu
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-sm text-on-surface hover:bg-surface-container-low focus-visible:outline-focus"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <nav aria-label="Mobile navigation" className="flex flex-col px-5 py-3">
          {STOREFRONT_NAVIGATION.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className="flex min-h-11 items-center border-b border-outline-variant text-sm font-medium text-on-surface hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="px-5 pb-8 pt-5">
          <h3 className="mb-2 text-sm font-semibold text-on-surface">
            Browse categories
          </h3>

          {isLoading ? (
            <SkeletonStatus label="Loading categories" className="space-y-3 py-3">
              {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-4 w-36" />)}
            </SkeletonStatus>
          ) : isError ? (
            <div className="py-3">
              <p role="alert" className="text-sm text-on-surface-variant">
                Categories are unavailable right now.
              </p>
              <Link
                href="/products"
                onClick={onClose}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
              >
                Browse all products
              </Link>
            </div>
          ) : categories.length === 0 ? (
            <p className="py-3 text-sm text-on-surface-variant">
              No categories are available right now.
            </p>
          ) : (
            <nav aria-label="Product categories" className="flex flex-col">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={categoryHref(category.slug)}
                  onClick={onClose}
                  className="flex min-h-11 items-center border-b border-outline-variant text-sm text-on-surface-variant hover:text-primary"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
