import { ShoppingBag } from "lucide-react";

import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";

import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Sign In",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest(returnTo);

  return (
    <AuthCard
      title="Sign in to Men’s Identity"
      description="Access your orders, saved addresses, and checkout."
      notice={
        returnTo === "/checkout" ? (
          <div className="flex items-start gap-3 rounded-lg bg-accent-container p-3 text-on-accent-container">
            <ShoppingBag size={18} className="shrink-0" aria-hidden="true" />

            <p className="text-xs font-medium leading-5">
              Sign in to place your order — you will return to Checkout.
            </p>
          </div>
        ) : null
      }
    >
      <LoginForm returnTo={returnTo} />
    </AuthCard>
  );
}
