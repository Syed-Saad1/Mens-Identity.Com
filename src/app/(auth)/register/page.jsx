import { AuthCard } from "@/features/auth/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";

import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Create Account",
};

export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;

  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest(returnTo);

  return (
    <AuthCard
      title="Create your account"
      description="We will send a 6-digit OTP to verify your email address."
    >
      <RegisterForm returnTo={returnTo} />
    </AuthCard>
  );
}
