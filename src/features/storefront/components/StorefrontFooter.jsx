"use Client";
import Link from "next/link";
import { Package } from "lucide-react";

import {
  STOREFRONT_FOOTER_SHOP,
  STOREFRONT_FOOTER_CUSTOMER_CARE,
  STOREFRONT_FOOTER_LEGAL,
  STOREFRONT_FOOTER_MOBILE,
  STOREFRONT_PAYMENT_METHODS,
} from "@/constants/storefront.constants";

const footerLinkClass =
  "text-xs leading-4 text-slate-200 transition-colors hover:text-white";

function FooterLinks({ title, links, className = "" }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <h3 className="text-xs font-semibold text-white">{title}</h3>

      {links.map((item) => (
        <Link key={item.label} href={item.href} className={footerLinkClass}>
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export default function StorefrontFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-primary text-white">
      {}
      <div className="mx-auto hidden max-w-7xl px-6 py-12 md:block lg:px-8">
        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-8 border-b border-slate-500 pb-8 lg:grid-cols-12"
        >
          {}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link href="/" className="flex w-fit items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded bg-white text-primary">
                <Package size={18} aria-hidden="true" />
              </div>

              <span className="text-xl font-semibold">Product</span>
            </Link>

            <p className="max-w-xs text-xs leading-4 text-slate-200">
              Curated Chinese electronics, workspace tools, and home essentials
              for Pakistani shoppers. Priced transparently in PKR.
            </p>
          </div>

          {}
          <FooterLinks
            title="Shop"
            links={STOREFRONT_FOOTER_SHOP}
            className="lg:col-span-2"
          />

          {}
          <FooterLinks
            title="Customer Care"
            links={STOREFRONT_FOOTER_CUSTOMER_CARE}
            className="lg:col-span-3"
          />

          {}
          <div className="flex flex-col gap-2 lg:col-span-3">
            <h3 className="text-xs font-semibold">Contact & Legal</h3>

            <Link href="/contact" className={footerLinkClass}>
              Contact & Support
            </Link>

            <Link href="/about" className={footerLinkClass}>
              About Product
            </Link>

            <div className="flex flex-wrap gap-4 pt-1">
              {STOREFRONT_FOOTER_LEGAL.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={footerLinkClass}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <p className="text-xs text-slate-200">
            &copy; {year} Product Pakistan. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {STOREFRONT_PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="rounded-sm bg-slate-900 px-2 py-1 text-[11px] font-semibold"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>

      {}
      <div className="flex flex-col gap-4 px-4 py-8 md:hidden">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold">
            Product
          </Link>

          <span className="text-xs text-slate-200">PKR (Rs.)</span>
        </div>

        <nav
          aria-label="Mobile footer navigation"
          className="flex flex-wrap gap-4"
        >
          {STOREFRONT_FOOTER_MOBILE.map((item) => (
            <Link key={item.label} href={item.href} className={footerLinkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="border-t border-slate-500 pt-2 text-xs text-slate-200">
          &copy; {year} Product Pakistan
        </p>
      </div>
    </footer>
  );
}
