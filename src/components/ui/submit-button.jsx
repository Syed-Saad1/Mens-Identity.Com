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
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 py-2 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-secondary active:bg-secondary focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-disabled-surface disabled:text-disabled-text"
    >
      {isPending && (
        <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
      )}

      {isPending ? loadingText : children}
    </button>
  );
}
