"use client";

import { useMutation } from "@tanstack/react-query";

import { storefrontApi } from "../api/storefront.api";

export default function NewsletterConfirmation({ token }) {
  const confirm = useMutation({
    mutationFn: storefrontApi.confirmNewsletter,
  });

  return (
    <main className="content-frame flex min-h-80 flex-col items-start justify-center py-12">
      <h1 className="font-headline text-2xl font-bold text-on-surface">
        Confirm your newsletter subscription
      </h1>
      {!token ? (
        <p role="alert" className="mt-4 text-sm text-error">
          This confirmation link is incomplete.
        </p>
      ) : confirm.isSuccess ? (
        <p role="status" className="mt-4 text-sm text-on-surface-variant">
          Your newsletter subscription is confirmed.
        </p>
      ) : (
        <>
          <p className="mt-4 text-sm text-on-surface-variant">
            Confirm that you want to receive email updates from Men’s Identity.
          </p>
          <button
            type="button"
            onClick={() => confirm.mutate(token)}
            disabled={confirm.isPending}
            className="mt-6 min-h-11 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:bg-secondary focus-visible:outline-focus disabled:opacity-60"
          >
            {confirm.isPending ? "Confirming…" : "Confirm subscription"}
          </button>
          {confirm.isError && (
            <p role="alert" className="mt-4 text-sm text-error">
              {confirm.error.response?.data?.message ??
                "Confirmation failed. Please try again."}
            </p>
          )}
        </>
      )}
    </main>
  );
}
