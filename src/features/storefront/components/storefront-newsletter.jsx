"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { storefrontApi } from "../api/storefront.api";

export default function StorefrontNewsletter() {
  const [email, setEmail] = useState("");
  const subscribe = useMutation({
    mutationFn: storefrontApi.subscribeNewsletter,
  });

  function handleSubmit(event) {
    event.preventDefault();
    subscribe.mutate(email);
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="bg-surface-container-low"
    >
      <div className="content-frame py-10 lg:min-h-48 lg:py-0">
        <div className="grid items-center gap-8 lg:min-h-48 lg:grid-cols-[minmax(0,1fr)_464px]">
          <div>
            <h2
              id="newsletter-title"
              className="font-headline text-2xl font-bold text-on-surface"
            >
              Join Our Newsletter
            </h2>
            <p className="mt-4 max-w-96 text-sm leading-6 text-on-surface-variant">
              Subscribe for updates from Men’s Identity.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Your email address
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="min-h-11 min-w-0 flex-1 rounded-md border border-outline-variant bg-surface px-3.5 text-sm text-on-surface placeholder:text-text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              />
              <button
                type="submit"
                disabled={subscribe.isPending}
                className="min-h-11 shrink-0 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60"
              >
                {subscribe.isPending ? "Sending…" : "Subscribe"}
              </button>
            </div>
            {subscribe.isSuccess && (
              <p role="status" className="mt-3 text-sm text-on-surface-variant">
                {subscribe.data.message}
              </p>
            )}
            {subscribe.isError && (
              <p role="alert" className="mt-3 text-sm text-error">
                {subscribe.error.response?.data?.message ??
                  "We couldn’t send a confirmation email. Please try again."}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
