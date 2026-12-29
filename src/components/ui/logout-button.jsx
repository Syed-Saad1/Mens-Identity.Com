"use client";

import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { getErrorMessage } from "@/utils/get-error-message";
import { useLogout } from "@/features/auth/hooks/use-auth";

export function LogoutButton({
  className = "inline-flex min-h-11 items-center justify-center  rounded-sm border border-outline bg-surface px-6 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-disabled-surface disabled:text-disabled-text",
}) {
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
      className={className}
    >
      {isPending ? (
        <LoaderCircle size={16} className="animate-spin" />
      ) : (
        <LogOut size={16} />
      )}

      {isPending ? "Signing out..." : "Sign Out"}
    </button>
  );
}
