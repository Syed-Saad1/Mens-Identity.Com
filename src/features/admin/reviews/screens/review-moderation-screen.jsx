"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Search } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";
import { productReviewsApi } from "@/features/storefront/api/product-reviews.api";
import { getErrorMessage } from "@/utils/get-error-message";

const paginationButtonClass =
  "inline-flex size-10 items-center justify-center rounded-sm text-sm font-medium text-on-surface-variant transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 2) {
    return [1, 2, "start-gap", totalPages - 1, totalPages];
  }

  if (currentPage >= totalPages - 1) {
    return [1, 2, "end-gap", totalPages - 1, totalPages];
  }

  return [1, "start-gap", currentPage - 1, currentPage, currentPage + 1, "end-gap", totalPages];
}

function ReviewTableSkeleton() {
  return (
    <SkeletonStatus label="Loading reviews" className="divide-y divide-outline-variant">
      <div className="flex items-center gap-4 border-y border-outline-variant px-5 py-3">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="h-3.5 flex-1" />
        <Skeleton className="h-3.5 w-14" />
      </div>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex min-h-20 items-center gap-4 px-5 py-4">
          <Skeleton className="size-12 shrink-0 rounded-sm" />
          <Skeleton className="h-4 w-32 shrink-0" />
          <Skeleton className="h-4 min-w-0 flex-1" />
          <Skeleton className="size-10 shrink-0" />
        </div>
      ))}
    </SkeletonStatus>
  );
}

export default function ReviewModerationScreen() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const client = useQueryClient();
  const queue = useQuery({
    queryKey: ["admin", "review-queue", status, page],
    queryFn: () => productReviewsApi.moderationList(status, page),
  });
  const moderation = useMutation({
    mutationFn: ({ id, status: nextStatus, currentStatus, updatedAt }) =>
      productReviewsApi.moderate(id, {
        status: nextStatus,
        currentStatus,
        updatedAt,
      }),
    onSuccess: async (_, variables) => {
      setNotice(
        variables.status === "APPROVED" ? "Review approved." : "Review rejected.",
      );
      setPage(1);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin", "review-queue"] }),
        client.invalidateQueries({ queryKey: ["product-reviews"] }),
        client.invalidateQueries({ queryKey: ["my-product-review"] }),
      ]);
    },
    onError: () => client.invalidateQueries({ queryKey: ["admin", "review-queue"] }),
  });

  const visibleReviews = useMemo(() => {
    const items = queue.data?.items ?? [];
    const query = search.trim().toLocaleLowerCase();

    if (!query) return items;

    return items.filter((review) =>
      [review.user?.name, review.product?.name, review.comment]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(query)),
    );
  }, [queue.data?.items, search]);

  function moderate(review, nextStatus) {
    setNotice("");
    moderation.mutate({
      id: review.id,
      status: nextStatus,
      currentStatus: review.status,
      updatedAt: review.updatedAt,
    });
  }

  const totalPages = queue.data?.pagination.totalPages ?? 1;
  const paginationItems = getPaginationItems(page, totalPages);

  return (
    <section className="overflow-hidden rounded-lg border border-outline-variant bg-surface">
      <header className="flex flex-col gap-3 border-b border-outline-variant px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h1 className="text-lg font-semibold text-on-surface">Reviews</h1>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 sm:w-60">
            <span className="sr-only">Search reviews on this page</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reviews"
              className="min-h-10 w-full rounded-md border border-outline-variant bg-surface py-2 pl-9 pr-3 text-sm text-on-surface outline-none placeholder:text-on-surface-variant focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </label>

          <label className="sr-only" htmlFor="review-status-filter">
            Review status
          </label>
          <select
            id="review-status-filter"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
              moderation.reset();
              setNotice("");
            }}
            className="min-h-10 rounded-md border border-outline-variant bg-surface px-3 text-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </header>

      {notice && (
        <p role="status" className="border-b border-outline-variant px-5 py-3 text-sm text-success">
          {notice}
        </p>
      )}
      {moderation.isError && (
        <p role="alert" className="border-b border-outline-variant px-5 py-3 text-sm text-error">
          {getErrorMessage(moderation.error)}
        </p>
      )}

      {queue.isLoading && <ReviewTableSkeleton />}

      {queue.isError && (
        <div role="alert" className="px-5 py-8 text-center text-sm text-error">
          <p>Unable to load reviews.</p>
          <button
            type="button"
            className="mt-2 min-h-10 px-3 font-medium underline underline-offset-2"
            onClick={() => queue.refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {queue.data && (
        <>
          <div
            className="overflow-x-auto"
            role="region"
            aria-label="Review table"
            tabIndex={0}
          >
            <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[68%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead>
                <tr className="h-11 border-y border-outline-variant">
                  <th scope="col" className="px-5 py-2 text-xs font-medium text-on-surface-variant">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-2 text-xs font-medium text-on-surface-variant">
                    Review
                  </th>
                  <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-on-surface-variant">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {visibleReviews.map((review) => (
                  <tr key={review.id} className="h-20">
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-container-low text-xs font-medium text-primary"
                        >
                          {getInitials(review.user?.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-on-surface" title={review.user?.name}>
                            {review.user?.name ?? "Customer unavailable"}
                          </p>
                          <p className="mt-1 text-xs text-on-surface-variant">
                            Rating {review.rating}/5
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p
                        className="truncate text-sm text-on-surface-variant"
                        title={review.comment}
                      >
                        {review.comment}
                      </p>
                      {review.product?.slug && (
                        <Link
                          href={`/products/${review.product.slug}#product-reviews`}
                          className="mt-1 block truncate text-xs font-medium text-on-accent-container hover:underline"
                          title={review.product.name}
                        >
                          {review.product.name}
                        </Link>
                      )}
                    </td>
                    <td className="px-2 py-3 text-center">
                      <details className="group relative inline-block text-left">
                        <summary
                          aria-label={`Actions for ${review.user?.name ?? "customer review"}`}
                          className="flex size-11 cursor-pointer list-none items-center justify-center rounded-sm text-on-surface-variant hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden"
                        >
                          <MoreHorizontal aria-hidden="true" className="size-5" />
                        </summary>
                        <div className="absolute right-0 top-full z-20 mt-1 flex min-w-36 flex-col rounded-md border border-outline-variant bg-surface p-1 shadow-md">
                          {review.status !== "APPROVED" && (
                            <button
                              type="button"
                              disabled={moderation.isPending}
                              onClick={() => moderate(review, "APPROVED")}
                              className="min-h-10 rounded-sm px-3 text-left text-sm font-medium text-on-surface hover:bg-background disabled:opacity-50"
                            >
                              Approve review
                            </button>
                          )}
                          {review.status !== "REJECTED" && (
                            <button
                              type="button"
                              disabled={moderation.isPending}
                              onClick={() => moderate(review, "REJECTED")}
                              className="min-h-10 rounded-sm px-3 text-left text-sm font-medium text-on-surface hover:bg-background disabled:opacity-50"
                            >
                              Reject review
                            </button>
                          )}
                        </div>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {visibleReviews.length === 0 && (
            <p className="border-t border-outline-variant px-5 py-8 text-center text-sm text-on-surface-variant">
              {search.trim()
                ? "No reviews on this page match your search."
                : "No reviews with this status."}
            </p>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Review pages"
              className="flex flex-wrap items-center justify-center gap-1 border-t border-outline-variant px-3 py-3"
            >
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || queue.isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className={paginationButtonClass}
              >
                ‹
              </button>
              {paginationItems.map((item) =>
                typeof item === "number" ? (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    disabled={queue.isFetching}
                    onClick={() => setPage(item)}
                    className={`${paginationButtonClass} ${item === page ? "bg-background text-on-surface" : ""}`}
                  >
                    {item}
                  </button>
                ) : (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center text-xs text-on-surface-variant"
                  >
                    …
                  </span>
                ),
              )}
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= totalPages || queue.isFetching}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                className={paginationButtonClass}
              >
                ›
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
