"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Truck, CreditCard, ShieldCheck } from "lucide-react";
import { AuthBackLink } from "@/features/auth/components/auth-back-link";
import BrandMark from "@/components/layout/BrandMark";
import { Suspense } from "react";
import StorefrontChrome from "@/features/storefront/components/StorefrontChrome";
import StorefrontFooter from "@/features/storefront/components/StorefrontFooter";

export default function AuthLayout({ children }) {
  const pathname = usePathname();

  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password"
  ) {
    return (
      <div className="flex min-h-dvh flex-col bg-surface text-on-surface">
        <StorefrontChrome />
        <div className="flex flex-1 flex-col">{children}</div>
        <StorefrontFooter showNewsletter={false} />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background text-on-surface lg:grid lg:grid-cols-[minmax(320px,0.85fr)_1.15fr]">
      <aside className="relative flex min-h-40 flex-col justify-between overflow-hidden bg-[#11212d] p-5 text-white sm:p-8 lg:min-h-dvh lg:p-12 xl:p-16">
        <Link href="/" className="relative z-10 flex w-fit items-center">
          <BrandMark inverse size="lg" />
        </Link>
        <div className="relative z-10 mt-8 hidden max-w-lg lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ccd0cf]">
            Shopping, made straightforward
          </p>
          <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tighter xl:text-5xl">
            Find your everyday style.
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-[#ccd0cf]">
            Explore men’s clothing with clear prices in rupees and a
            straightforward checkout.
          </p>
          <div className="mt-10 grid gap-4 border-t border-white/15 pt-6 text-sm">
            <p className="flex items-center gap-3">
              <Truck size={18} aria-hidden="true" /> Rs. 360 flat nationwide
              delivery
            </p>
            <p className="flex items-center gap-3">
              <CreditCard size={18} aria-hidden="true" /> Cash on Delivery and
              Stripe card payment
            </p>
            <p className="flex items-center gap-3">
              <ShieldCheck size={18} aria-hidden="true" /> Email verification
              for your account
            </p>
          </div>
        </div>
        <p className="relative z-10 mt-6 hidden text-xs text-[#9ba8ab] lg:block">
          © {new Date().getFullYear()} Men’s Identity
        </p>
      </aside>

      <section className="flex min-h-[calc(100dvh-10rem)] flex-col px-4 pb-8 sm:px-8 lg:min-h-dvh lg:px-10 xl:px-16">
        <header className="mx-auto flex w-full max-w-md items-center justify-between pt-4 lg:pt-8">
          <span aria-hidden="true" />
          <Suspense fallback={null}>
            <AuthBackLink />
          </Suspense>
        </header>
        <main className="mx-auto my-8 flex w-full max-w-md flex-1 items-center">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-md pb-4 text-center lg:hidden">
          <p className="text-xs text-on-surface-variant">
            © {new Date().getFullYear()} Men’s Identity
          </p>
        </footer>
      </section>
    </div>
  );
}
