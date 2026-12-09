"use client";

import { useActionState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction, type ReviewState } from "@/actions/review";

export function ReviewForm({
  productId,
  defaultName,
  signedIn,
}: {
  productId: string;
  defaultName?: string;
  signedIn: boolean;
}) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    submitReviewAction,
    null,
  );

  if (!signedIn) {
    return (
      <p className="rounded-lg border border-ink-100 bg-cream-100 p-4 text-sm text-ink-600">
        Please sign in to leave a review.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className="mb-1 block text-xs font-medium text-ink-700">
            Your name
          </label>
          <input
            id="review-name"
            name="name"
            defaultValue={defaultName}
            required
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="review-rating" className="mb-1 block text-xs font-medium text-ink-700">
            Rating
          </label>
          <select
            id="review-rating"
            name="rating"
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
            defaultValue="5"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)}{" "}
                {n === 5 ? "Excellent" : n === 1 ? "Poor" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="review-title" className="mb-1 block text-xs font-medium text-ink-700">
          Title (optional)
        </label>
        <input
          id="review-title"
          name="title"
          className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
        />
      </div>
      <div>
        <label htmlFor="review-body" className="mb-1 block text-xs font-medium text-ink-700">
          Your review
        </label>
        <textarea
          id="review-body"
          name="body"
          rows={3}
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
        />
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.success && <p className="text-xs text-emerald-600">{state.success}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
      >
        <Star className="size-4" /> {pending ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
