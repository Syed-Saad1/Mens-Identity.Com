"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productReviewsApi } from "../api/product-reviews.api";
import { buildAuthUrl } from "@/utils/auth/return-url";
import { getErrorMessage } from "@/utils/get-error-message";
import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";

const reviewKey = (slug) => ["product-reviews", slug];
const mineKey = (slug, userId) => ["my-product-review", slug, userId];
const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-sm border border-outline-variant px-4 text-sm font-medium text-on-surface hover:bg-surface-container-low disabled:opacity-50";
const primaryClass = "inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-5 text-sm font-medium text-on-primary hover:opacity-90 disabled:opacity-50";

function Stars({ rating }) {
  return (
    <span role="img" className="inline-flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star key={value} size={16} aria-hidden="true" className={value <= rating ? "fill-current text-primary" : "text-outline"} />
      ))}
    </span>
  );
}

function ReviewForm({ initial, onSubmit, onCancel, pending, error }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [localError, setLocalError] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!rating || comment.trim().length < 10) {
      setLocalError("Choose a rating and write at least 10 characters.");
      return;
    }
    setLocalError("");
    onSubmit({ rating, comment: comment.trim() });
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-md border border-outline-variant p-4 sm:p-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-on-surface">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-focus">
              <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
              <span className="sr-only">{value} {value === 1 ? "star" : "stars"}</span>
              <Star size={24} aria-hidden="true" className={value <= rating ? "fill-current text-primary" : "text-outline"} />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-2 text-sm font-medium text-on-surface">
        Your review
        <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} minLength={10} rows={5} required
          placeholder="What would you like other shoppers to know?"
          className="w-full rounded-md border border-input-border bg-surface px-3 py-2 font-normal leading-6 text-on-surface" />
      </label>
      <p className="text-xs text-on-surface-variant">{comment.length}/2000 characters. Reviews are published after approval.</p>
      {(localError || error) && <p role="alert" className="text-sm text-error">{localError || error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className={primaryClass}>{pending ? "Saving..." : initial ? "Save review" : "Submit review"}</button>
        {onCancel && <button type="button" disabled={pending} onClick={onCancel} className={buttonClass}>Cancel</button>}
      </div>
    </form>
  );
}

export default function ProductReviews({ product, userId, userRole, isAuthLoading }) {
  const { slug } = product;
  const customerId = userRole === "CUSTOMER" ? userId : null;
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState("");
  const client = useQueryClient();
  const reviews = useQuery({ queryKey: [...reviewKey(slug), page], queryFn: () => productReviewsApi.list(slug, page) });
  const mine = useQuery({
    queryKey: mineKey(slug, customerId), queryFn: () => productReviewsApi.mine(slug), enabled: Boolean(customerId),
  });
  const mutation = useMutation({
    mutationFn: ({ action, data }) => productReviewsApi[action](slug, data),
    onSuccess: async (data, variables) => {
      client.setQueryData(mineKey(slug, customerId), variables.action === "remove" ? null : data);
      setEditing(false);
      setConfirmDelete(false);
      setNotice(variables.action === "remove" ? "Your review was removed." : "Your review was submitted for approval.");
      setPage(1);
      await client.invalidateQueries({ queryKey: reviewKey(slug) });
    },
  });
  function startEdit() { mutation.reset(); setNotice(""); setEditing(true); setConfirmDelete(false); }
  const own = mine.data;
  const summary = reviews.data?.summary;
  const returnTo = `/products/${slug}#product-reviews`;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <h2 className="text-base font-semibold text-on-surface">Customer reviews</h2>
      {reviews.isLoading && <SkeletonStatus label="Loading customer reviews" className="space-y-3">{[0, 1].map((item) => <div key={item} className="space-y-3 rounded-md border border-outline-variant p-4"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3.5 w-full" /><Skeleton className="h-3.5 w-2/3" /></div>)}</SkeletonStatus>}
      {reviews.isError && <div role="alert" className="text-sm text-error">Unable to load reviews. <button type="button" onClick={() => reviews.refetch()} className="underline">Try again</button></div>}
      {summary && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-semibold text-on-surface">{summary.average === null ? "—" : summary.average.toFixed(1)} / 5</span>
            <Stars rating={Math.round(summary.average ?? 0)} />
            <span className="text-sm text-on-surface-variant">{summary.count} {summary.count === 1 ? "review" : "reviews"}</span>
          </div>
          <div className="flex max-w-sm flex-1 flex-col gap-1">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div key={rating} className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="w-8">{rating} star</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${summary.count ? summary.distribution[rating] / summary.count * 100 : 0}%` }} />
                </span>
                <span className="w-6 text-right tabular-nums">{summary.distribution[rating]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {notice && <p role="status" className="text-sm text-success">{notice}</p>}
      {isAuthLoading ? null : !userId ? (
        <div className="flex flex-wrap items-center gap-3">
          <Link href={buildAuthUrl("/login", returnTo)} className={primaryClass}>Sign in to review</Link>
          <Link href={buildAuthUrl("/register", returnTo)} className="text-sm font-medium text-on-surface underline">Create an account</Link>
        </div>
      ) : !customerId ? (
        <p className="text-sm text-on-surface-variant">Reviews can be submitted from a customer account.</p>
      ) : mine.isLoading ? (
        <SkeletonStatus label="Loading your review" className="space-y-3 rounded-md border border-outline-variant p-4"><Skeleton className="h-4 w-28" /><Skeleton className="h-3.5 w-full" /><Skeleton className="h-10 w-24" /></SkeletonStatus>
      ) : mine.isError ? (
        <p role="alert" className="text-sm text-error">Unable to load your review. <button type="button" className="underline" onClick={() => mine.refetch()}>Try again</button></p>
      ) : !own || editing ? (
        <ReviewForm key={own?.updatedAt ?? "new"} initial={own} pending={mutation.isPending}
          error={mutation.isError ? getErrorMessage(mutation.error) : ""}
          onCancel={own ? () => { setEditing(false); mutation.reset(); } : undefined}
          onSubmit={(data) => { setNotice(""); mutation.mutate({ action: own ? "update" : "create", data }); }} />
      ) : (
        <div className="flex flex-col gap-3 rounded-md border border-outline-variant p-4">
          <h3 className="text-sm font-semibold text-on-surface">Your review</h3>
          <Stars rating={own.rating} />
          <p className="whitespace-pre-wrap break-words text-sm text-on-surface-variant">{own.comment}</p>
          <p className="text-sm text-on-surface-variant">{own.status === "PENDING" ? "Awaiting approval" : own.status === "APPROVED" ? "Published" : "Not approved"}</p>
          {mutation.isError && <p role="alert" className="text-sm text-error">{getErrorMessage(mutation.error)}</p>}
          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Remove your review?</span>
              <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "remove" })} className={buttonClass}>Remove</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className={buttonClass}>Cancel</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={startEdit} className={buttonClass}>Edit review</button>
              <button type="button" onClick={() => { mutation.reset(); setConfirmDelete(true); }} className={buttonClass}>Remove review</button>
            </div>
          )}
        </div>
      )}
      {reviews.data && (reviews.data.items.length ? (
        <ul className="divide-y divide-outline-variant border-t border-outline-variant">
          {reviews.data.items.map((review) => (
            <li key={review.id} className="flex flex-col gap-2 py-4">
              <Stars rating={review.rating} />
              <div className="flex flex-wrap items-baseline gap-3 text-sm">
                <span className="font-medium text-on-surface">{review.author}</span>
                <time dateTime={review.createdAt} className="text-on-surface-variant">{new Date(review.createdAt).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" })}</time>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-on-surface-variant">{review.comment}</p>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-on-surface-variant">No approved reviews yet.</p>)}
      {reviews.data?.pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={page <= 1 || reviews.isFetching} onClick={() => setPage(page - 1)} className={buttonClass}>Previous</button>
          <span className="text-sm">Page {page} of {reviews.data.pagination.totalPages}</span>
          <button type="button" disabled={page >= reviews.data.pagination.totalPages || reviews.isFetching} onClick={() => setPage(page + 1)} className={buttonClass}>Next</button>
        </div>
      )}
    </div>
  );
}
