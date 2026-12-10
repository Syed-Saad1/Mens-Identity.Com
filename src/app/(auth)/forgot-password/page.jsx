import { AuthCard } from "@/features/auth/components/auth-card";

import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Forgot Password",
};

export default async function ForgotPasswordPage({ searchParams }) {
  const params = await searchParams;
  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest();

  return (
    <AuthCard
      title="Forgot password?"
      description="Enter your registered email address and we will send a 6-digit recovery OTP to reset your password."
    >
      <ForgotPasswordForm returnTo={returnTo} />
    </AuthCard>
  );
}
