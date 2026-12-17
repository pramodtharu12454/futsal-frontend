'use client';

import { CheckCircle2, MessageSquareQuote, Send, Star, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { SectionHeading } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { cn, formatDate } from '@/lib/format';
import type { Review } from '@/lib/types';

export function ClientReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAllModal, setShowAllModal] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (showAllModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showAllModal]);

  useEffect(() => {
    let active = true;
    apiFetch<{ reviews: Review[] }>('/reviews')
      .then((res) => {
        if (active) setReviews(res.reviews || []);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (comment.trim().length < 5) {
      setFeedback({ type: 'error', text: 'Please write a short review (at least 5 characters).' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ message?: string }>('/reviews', {
        method: 'POST',
        body: {
          name: name.trim(),
          rating,
          comment: comment.trim(),
        },
      });
      setName('');
      setRating(5);
      setComment('');
      setFeedback({
        type: 'success',
        text: res.message || 'Thank you! Your review has been submitted for admin approval.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit review right now.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="mt-16 scroll-mt-24">
      <SectionHeading
        eyebrow="Player Feedback"
        title="Client Reviews"
        description="See what players and teams say about our pitches, and share your own experience."
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
        <div className="overflow-hidden">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl border border-slate-200/80 bg-white/70 p-5"
                />
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <>
              <div className="group/marquee relative h-[380px] overflow-hidden">
              <div
                className="flex flex-col gap-4 group-hover/marquee:[animation-play-state:paused]"
                style={{
                  animation: 'reviewScrollDown 28s linear infinite',
                }}
              >
                {[0, 1].map((dupIdx) => (
                  <div key={dupIdx} className="grid gap-4 sm:grid-cols-2">
                    {reviews.slice(0, 4).map((review, idx) => {
                      const key = `${dupIdx}-${review._id || review.id || review.name}-${idx}`;
                      const initial = review.name.trim().charAt(0).toUpperCase() || 'P';
                      return (
                        <article
                          key={key}
                          className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                                {Array.from({ length: 5 }).map((_, starIdx) => (
                                  <Star
                                    key={starIdx}
                                    size={15}
                                    className={
                                      starIdx < review.rating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'fill-slate-100 text-slate-200'
                                    }
                                  />
                                ))}
                              </div>
                              <MessageSquareQuote size={18} className="text-emerald-200 transition group-hover:text-emerald-400" />
                            </div>
                            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                              &ldquo;{review.comment}&rdquo;
                            </p>
                          </div>

                          <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-black text-emerald-800">
                              {initial}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900">{review.name}</p>
                              {review.createdAt && (
                                <p className="text-[11px] text-slate-400">{formatDate(review.createdAt.slice(0, 10))}</p>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
              <style jsx>{`
                @keyframes reviewScrollDown {
                  0% {
                    transform: translateY(-50%);
                  }
                  100% {
                    transform: translateY(0);
                  }
                }
              `}</style>
            </div>
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <MessageSquareQuote size={15} />
                Show All Reviews ({reviews.length})
              </button>
            </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-center">
              <p className="text-sm font-bold text-slate-700">No approved reviews yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Be the first player to leave a review for Sajilo Futsal!
              </p>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-black text-slate-900">Leave a Review</h3>
          <p className="mt-1 text-xs text-slate-500">
            Your comment will appear here once approved by the club admin.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="review-name" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Your Name
              </label>
              <input
                id="review-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Shrestha"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Rating
              </span>
              <div className="mt-1.5 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = (hoverRating || rating) >= value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoverRating(value)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        size={22}
                        className={cn(
                          'transition-colors',
                          active ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
                        )}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-bold text-slate-500">{rating}/5</span>
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Your Comment
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the turf, lighting, and booking experience?"
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            {feedback && (
              <div
                className={cn(
                  'flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold',
                  feedback.type === 'success'
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border border-rose-200 bg-rose-50 text-rose-700'
                )}
              >
                {feedback.type === 'success' && <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full justify-center disabled:opacity-60"
            >
              <Send size={15} />
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>

      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowAllModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All client reviews"
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  All Client Reviews ({reviews.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Verified player feedback for Sajilo Futsal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close reviews popup"
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-4 overflow-y-auto p-6 sm:grid-cols-2">
              {reviews.map((review, idx) => {
                const key = `modal-${review._id || review.id || review.name}-${idx}`;
                const initial = review.name.trim().charAt(0).toUpperCase() || 'P';
                return (
                  <article
                    key={key}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              size={15}
                              className={
                                starIdx < review.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-100 text-slate-200'
                              }
                            />
                          ))}
                        </div>
                        <MessageSquareQuote size={18} className="text-emerald-300" />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-3 border-t border-slate-200/70 pt-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-black text-emerald-800">
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{review.name}</p>
                        {review.createdAt && (
                          <p className="text-[11px] text-slate-400">{formatDate(review.createdAt.slice(0, 10))}</p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
