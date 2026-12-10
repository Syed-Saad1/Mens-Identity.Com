import { LoaderCircle } from "lucide-react";

export function SubmitButton({
  children,
  isPending = false,
  loadingText = "Please wait...",
  disabled = false,
}) {
  return (
    <button
      type="submit"
      disabled={isPending || disabled}
      aria-busy={isPending}
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending && (
        <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
      )}

      {isPending ? loadingText : children}
    </button>
  );
}
