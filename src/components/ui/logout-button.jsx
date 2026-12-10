"use client";

import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { getErrorMessage } from "@/utils/get-error-message";
import { useLogout } from "@/features/auth/hooks/use-auth";

export function LogoutButton() {
  const router = useRouter();

  const { mutate, isPending } = useLogout();

  function handleLogout() {
    mutate(undefined, {
      onSuccess: () => {
        toast.success("Logged out successfully");

        router.replace("/login");
        router.refresh();
      },

      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low disabled:opacity-50"
    >
      {isPending ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : (
        <LogOut size={18} />
      )}

      {isPending ? "Signing out..." : "Sign Out"}
    </button>
  );
}
