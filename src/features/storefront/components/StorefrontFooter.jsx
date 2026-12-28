"use client";

import Link from "next/link";

import {
  STOREFRONT_FOOTER_CUSTOMER_CARE,
  STOREFRONT_FOOTER_LEGAL,
  STOREFRONT_FOOTER_SHOP,
  STOREFRONT_PAYMENT_METHODS,
} from "@/constants/storefront.constants";
import { usePublicCategories } from "../hooks/use-storefront";
import StorefrontNewsletter from "./storefront-newsletter";
import Image from "next/image";

const linkClass =
  "inline-flex min-h-10 items-center text-sm leading-5 text-on-surface-variant hover:text-on-surface hover:underline";

const mediaIcon = [
  { id: "TT-1", img: "/tiktok.svg", href: "https://tiktok.com" },
  { id: "IG-2", img: "/instagram.svg", href: "https://instagram.com" },
  { id: "FB-3", img: "/facebook.svg", href: "https://facebook.com" },
  { id: "YT-1", img: "/youtube.svg", href: "https://youtube.com" },
];
const companyLinks = [
  { label: "About Men’s Identity", href: "/about" },
  { label: "Contact and support", href: "/contact" },
];

function FooterLinks({ links }) {
  return (
    <ul>
      {links.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={linkClass}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CategoryLinks({ categories, isLoading, isError }) {
  if (isLoading) {
    return (
      <p role="status" className="text-sm text-on-surface-variant">
        Loading categories…
      </p>
    );
  }

  if (isError || categories.length === 0) {
    return (
      <p className="text-sm leading-5 text-on-surface-variant">
        {isError
          ? "Categories are unavailable. "
          : "No categories are available. "}
        <Link href="/products" className="underline">
          Shop all products
        </Link>
      </p>
    );
  }

  return (
    <ul>
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={`/products?category=${encodeURIComponent(category.slug)}`}
            className={linkClass}
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FooterGroup({ title, children }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-3 text-sm font-medium uppercase text-text-muted">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function StorefrontFooter() {
  const year = new Date().getFullYear();
  const categoryQuery = usePublicCategories();

  return (
    <footer className="mt-auto bg-surface text-on-surface">
      <StorefrontNewsletter />
      <div className="border-t border-divider">
        <div className="content-frame">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-4 lg:grid-cols-[1.5fr_1.25fr_1fr_1fr_1.15fr] lg:gap-x-8 lg:py-20">
            <div className="col-span-2 md:col-span-4 lg:col-span-1">
              <Link
                href="/"
                aria-label="Men’s Identity home"
                className="inline-flex min-h-11 items-center font-display text-xl font-semibold tracking-[-0.04em] text-on-surface"
              >
                Men’s Identity
              </Link>
              <p className="mt-2 max-w-64 text-sm leading-6 text-on-surface-variant">
                Men's Identity is a Fashion Brand and also it's available on
                socail media.{" "}
              </p>
              {mediaIcon?.map((item) => (
                <div className="inline-flex justify-center items-center mt-6 px-2">
                  <Link key={item?.id} href={item?.href}>
                    <Image height={20} width={20} src={item?.img} />
                  </Link>
                </div>
              ))}
            </div>

            <FooterGroup title="Support">
              <nav aria-label="Footer support">
                <FooterLinks
                  links={[
                    ...STOREFRONT_FOOTER_CUSTOMER_CARE,
                    ...STOREFRONT_FOOTER_LEGAL,
                  ]}
                />
              </nav>
            </FooterGroup>

            <FooterGroup title="Company">
              <nav aria-label="Footer company">
                <FooterLinks links={companyLinks} />
              </nav>
            </FooterGroup>

            <FooterGroup title="Shop">
              <nav aria-label="Footer shop">
                <FooterLinks links={STOREFRONT_FOOTER_SHOP} />
                <details>
                  <summary className="min-h-10 cursor-pointer content-center text-sm text-on-surface-variant hover:text-on-surface">
                    Categories
                  </summary>
                  <CategoryLinks
                    categories={categoryQuery.data ?? []}
                    isLoading={categoryQuery.isLoading}
                    isError={categoryQuery.isError}
                  />
                </details>
              </nav>
            </FooterGroup>

            <FooterGroup title="Accepted payments">
              <ul className="space-y-2 text-sm leading-6 text-on-surface-variant">
                {STOREFRONT_PAYMENT_METHODS.map((method) => (
                  <li key={method}>{method}</li>
                ))}
              </ul>
            </FooterGroup>
          </div>

          <div className="border-t border-divider py-6 text-center">
            <p className="text-sm text-on-surface-variant">
              © {year} Men’s Identity. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
