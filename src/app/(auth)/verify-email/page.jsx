import { VerifyEmailForm } from "@/features/auth/components/verify-email-form";

import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Verify Email",
};

export default async function VerifyEmailPage({ searchParams }) {
  const params = await searchParams;

  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest(returnTo);

  return <VerifyEmailForm returnTo={returnTo} />;
}
