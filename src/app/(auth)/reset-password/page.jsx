import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Reset Password",
};

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest();

  return <ResetPasswordForm returnTo={returnTo} />;
}
