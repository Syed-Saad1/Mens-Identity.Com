"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productReviewsApi } from "@/features/storefront/api/product-reviews.api";
import { getErrorMessage } from "@/utils/get-error-message";

const actionClass = "inline-flex min-h-10 items-center justify-center rounded-sm border border-outline-variant px-4 text-sm font-medium disabled:opacity-50";

export default function ReviewModerationScreen() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("PENDING");
  const [notice, setNotice] = useState("");
  const client = useQueryClient();
  const queue = useQuery({ queryKey: ["admin", "review-queue", status, page], queryFn: () => productReviewsApi.moderationList(status, page) });
  const moderation = useMutation({
    mutationFn: ({ id, status, currentStatus, updatedAt }) => productReviewsApi.moderate(id, { status, currentStatus, updatedAt }),
    onSuccess: async (_, variables) => {
      setNotice(variables.status === "APPROVED" ? "Review approved." : "Review rejected.");
      setPage(1);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin", "review-queue"] }),
        client.invalidateQueries({ queryKey: ["product-reviews"] }),
        client.invalidateQueries({ queryKey: ["my-product-review"] }),
      ]);
    },
    onError: () => client.invalidateQueries({ queryKey: ["admin", "review-queue"] }),
  });
  function moderate(review, status) {
    setNotice("");
    moderation.mutate({ id: review.id, status, currentStatus: review.status, updatedAt: review.updatedAt });
  }
  return (
    <section className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-on-surface">Product reviews</h1>
        <p className="mt-2 text-sm text-on-surface-variant">Review customer submissions before they appear on product pages.</p>
      </header>
      <label className="flex flex-wrap items-center gap-3 text-sm font-medium text-on-surface">
        Review status
        <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); moderation.reset(); setNotice(""); }}
          className="min-h-11 rounded-sm border border-input-border bg-surface px-3">
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </label>
      {notice && <p role="status" className="text-sm text-success">{notice}</p>}
      {moderation.isError && <p role="alert" className="text-sm text-error">{getErrorMessage(moderation.error)}</p>}
      {queue.isLoading && <p role="status">Loading pending reviews…</p>}
      {queue.isError && <p role="alert" className="text-sm text-error">Unable to load reviews. <button type="button" className="underline" onClick={() => queue.refetch()}>Try again</button></p>}
      {queue.data && (queue.data.items.length ? (
        <ul className="divide-y divide-outline-variant border-y border-outline-variant">
          {queue.data.items.map((review) => (
            <li key={review.id} className="flex flex-col gap-3 py-4">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <Link href={`/products/${review.product.slug}#product-reviews`} className="font-semibold text-on-surface underline">{review.product.name}</Link>
                <span className="text-sm text-on-surface-variant">{review.user.name} · {review.rating}/5</span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm text-on-surface-variant">{review.comment}</p>
              <div className="flex flex-wrap gap-2">
                {review.status !== "APPROVED" && <button type="button" disabled={moderation.isPending} onClick={() => moderate(review, "APPROVED")} className={`${actionClass} bg-primary text-on-primary`}>Approve</button>}
                {review.status !== "REJECTED" && <button type="button" disabled={moderation.isPending} onClick={() => moderate(review, "REJECTED")} className={actionClass}>Reject</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-on-surface-variant">No reviews with this status.</p>)}
      {queue.data?.pagination.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <button type="button" disabled={page <= 1 || queue.isFetching} onClick={() => setPage(page - 1)} className={actionClass}>Previous</button>
          <span className="text-sm">Page {page} of {queue.data.pagination.totalPages}</span>
          <button type="button" disabled={page >= queue.data.pagination.totalPages || queue.isFetching} onClick={() => setPage(page + 1)} className={actionClass}>Next</button>
        </div>
      )}
    </section>
  );
}
