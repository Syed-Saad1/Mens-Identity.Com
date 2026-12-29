import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { requireGuest } from "@/utils/auth/page-guard";
import { getSafeReturnUrl } from "@/utils/auth/return-url";

export const metadata = {
  title: "Reset Password | Men’s Identity",
};

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const returnTo = getSafeReturnUrl(params?.returnTo);

  await requireGuest();

  return (
    <>
      <header className="bg-surface-container-low">
        <div className="content-frame flex min-h-24 flex-col justify-center gap-2 px-3 py-5 sm:min-h-32">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em] text-on-surface">
            Reset Password
          </h1>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-medium">
            <Link href="/" className="text-on-surface-variant hover:text-on-surface">
              Men’s Identity
            </Link>
            <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
            <span aria-current="page" className="text-on-surface">Reset Password</span>
          </nav>
        </div>
      </header>

      <main className="content-frame flex w-full flex-1 justify-center px-4 py-12 sm:py-16 lg:py-20">
        <ResetPasswordForm returnTo={returnTo} />
      </main>
    </>
  );
}
