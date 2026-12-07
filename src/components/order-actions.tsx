"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageSquareText, Star, X } from "lucide-react";
import { cn } from "@/lib/format";
import { useToast } from "./providers";

export type ReviewDTO = {
  rating: number;
  comment: string;
  createdAt: string;
};

type Props = {
  orderId: string;
  initialStatus: string;
  initialReview: ReviewDTO | null;
};

type Action = "cancel" | "received" | "review";

export function OrderActions({
  orderId,
  initialStatus,
  initialReview,
}: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [review, setReview] = useState(initialReview);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { push } = useToast();

  const updateStatus = async (action: "cancel" | "received") => {
    setBusy(action);
    setError(null);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not update this order.");
        return;
      }

      setStatus(data.order.status);
      setConfirmCancel(false);
      push(action === "cancel" ? "Order cancelled" : "Order marked as received");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Choose a star rating before submitting.");
      return;
    }

    setBusy("review");
    setError(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not save your review.");
        return;
      }

      setReview(data.review);
      push("Thanks for sharing your review!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const statusLabel =
    status === "DELIVERED"
      ? "Delivered"
      : status === "CANCELLED"
        ? "Cancelled"
        : status === "PLACED"
          ? "Order confirmed"
          : status;

  return (
    <section className="rounded-3xl border border-smoke bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Order status</h2>
        <span
          className={cn(
            "rounded-full px-3.5 py-1.5 text-xs font-bold",
            status === "DELIVERED"
              ? "bg-leaf-soft text-leaf"
              : status === "CANCELLED"
                ? "bg-smoke text-ink-soft"
                : "bg-flame/10 text-flame"
          )}
        >
          {statusLabel}
        </span>
      </div>

      {status === "PLACED" && (
        <>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Confirm receipt once your food arrives. You can cancel this order before then.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void updateStatus("received")}
              disabled={busy !== null}
              className="flex items-center justify-center gap-2 rounded-xl bg-leaf px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-leaf/90 disabled:opacity-60"
            >
              {busy === "received" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Order received
            </button>
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              disabled={busy !== null}
              className="flex items-center justify-center gap-2 rounded-xl border border-smoke px-5 py-3 text-sm font-bold text-ink-soft transition-colors hover:border-[#b03030] hover:text-[#b03030] disabled:opacity-60"
            >
              <X className="h-4 w-4" />
              Cancel order
            </button>
          </div>
          {confirmCancel && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#b03030]/5 p-4">
              <p className="text-sm font-semibold">Are you sure you want to cancel?</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  disabled={busy !== null}
                  className="rounded-lg px-3 py-2 text-xs font-bold text-ink-soft hover:bg-smoke"
                >
                  Keep order
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus("cancel")}
                  disabled={busy !== null}
                  className="rounded-lg bg-[#b03030] px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
                >
                  {busy === "cancel" ? "Cancelling…" : "Confirm cancellation"}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {status === "CANCELLED" && (
        <p className="mt-3 text-sm text-ink-soft">
          This order was cancelled and cannot be changed.
        </p>
      )}

      {status === "DELIVERED" && !review && (
        <form onSubmit={submitReview} className="mt-4 border-t border-smoke pt-4">
          <h3 className="flex items-center gap-2 font-display font-bold">
            <MessageSquareText className="h-4 w-4 text-flame" />
            How was your order?
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            Your review helps others choose what to order.
          </p>
          <div className="mt-3 flex items-center gap-1" role="group" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`Rate ${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
                className="rounded-md p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    "h-7 w-7",
                    value <= rating ? "fill-gold text-gold" : "text-ink-soft/30"
                  )}
                />
              </button>
            ))}
          </div>
          <label className="mt-3 block">
            <span className="sr-only">Review comment (optional)</span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Tell us what you liked (optional)"
              className="w-full resize-y rounded-xl border border-smoke bg-cream px-4 py-3 text-sm outline-none transition-colors focus:border-flame"
            />
            <span className="mt-1 block text-right text-xs text-ink-soft">
              {comment.length}/1000
            </span>
          </label>
          <button
            type="submit"
            disabled={busy !== null || rating < 1}
            className="mt-3 rounded-xl bg-flame px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-flame-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy === "review" ? "Submitting…" : "Submit review"}
          </button>
        </form>
      )}

      {review && (
        <div className="mt-4 border-t border-smoke pt-4">
          <p className="font-display font-bold">Your review</p>
          <div className="mt-2 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Star
                key={value}
                className={cn(
                  "h-4 w-4",
                  value <= review.rating ? "fill-gold text-gold" : "text-ink-soft/25"
                )}
              />
            ))}
            <span className="ml-1 text-xs font-semibold text-ink-soft">
              {new Date(review.createdAt).toLocaleDateString("en-IN")}
            </span>
          </div>
          {review.comment && (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
              {review.comment}
            </p>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[#b03030]/10 px-4 py-3 text-sm font-semibold text-[#b03030]">
          {error}
        </p>
      )}
    </section>
  );
}
