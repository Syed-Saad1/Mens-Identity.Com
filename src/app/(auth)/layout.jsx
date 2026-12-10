import Link from "next/link";
import { Box } from "lucide-react";

import { AuthBackLink } from "@/features/auth/components/auth-back-link";
import { Suspense } from "react";

export default async function AuthLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col justify-between bg-background p-4 text-on-surface lg:p-8">
      <header className="mx-auto flex w-full max-w-md items-center justify-between pt-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Box size={20} />
          </div>

          <span className="text-xl font-semibold">Product</span>
        </Link>
        <Suspense fallback={null}>
          <AuthBackLink />
        </Suspense>{" "}
      </header>

      <main className="mx-auto my-8 w-full max-w-md">{children}</main>

      <footer className="mx-auto w-full max-w-md pb-4 text-center">
        <p className="text-xs text-on-surface-variant">
          © 2026 Product Pakistan
        </p>
      </footer>
    </div>
  );
}
