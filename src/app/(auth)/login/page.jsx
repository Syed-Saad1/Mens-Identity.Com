import { ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "@/features/auth/components/login-form";

import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Login | Men’s Identity",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest(returnTo);

  return (
    <>
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em] text-on-surface">
            Login
          </h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">
              Men’s Identity
            </Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span aria-current="page" className="text-on-surface">Login</span>
          </nav>
        </div>
      </header>

      <main className="content-frame flex w-full flex-1 justify-center px-4 py-12 sm:py-16 lg:py-20">
        <section aria-label="Login to your account" className="w-full max-w-80">
          {returnTo === "/checkout" && (
            <div className="mb-6 flex items-start gap-3 rounded-md bg-accent-container p-3 text-on-accent-container">
              <ShoppingBag size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-xs font-medium leading-5">
                Sign in to place your order — you will return to Checkout.
              </p>
            </div>
          )}
          <LoginForm returnTo={returnTo} />
        </section>
      </main>
    </>
  );
}
