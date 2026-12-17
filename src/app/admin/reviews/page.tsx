'use client';

import {
  CheckCircle2,
  MessageSquareQuote,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AdminPageHeader, AdminSectionCard } from '@/components/admin-shell';
import { StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { cn, formatDate } from '@/lib/format';
import type { Review } from '@/lib/types';

type FilterStatus = 'all' | 'pending' | 'approved' | 'rejected';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadReviews() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ reviews: Review[] }>('/reviews/manage');
      setReviews(res.reviews || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load client reviews');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleStatusChange(id: string, status: 'approved' | 'rejected') {
    setBusyId(id);
    try {
      const res = await apiFetch<{ review: Review }>(`/reviews/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setReviews((prev) =>
        prev.map((item) => ((item._id || item.id) === id ? res.review : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update review status');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
      setReviews((prev) => prev.filter((item) => (item._id || item.id) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete review');
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => {
    return {
      all: reviews.length,
      pending: reviews.filter((r) => r.status === 'pending').length,
      approved: reviews.filter((r) => r.status === 'approved').length,
      rejected: reviews.filter((r) => r.status === 'rejected').length,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (filter === 'all') return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Moderation"
        title="Client Reviews"
        description="Approve or reject player review comments before they appear on the public homepage."
      />

      {error && <StatePanel type="error" title="Review moderation error" message={error} />}

      <AdminSectionCard
        title="Review Queue"
        description="Only approved reviews are visible to visitors above the contact form."
        action={
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'pending', 'approved', 'rejected'] as FilterStatus[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition',
                  filter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {tab} ({counts[tab]})
              </button>
            ))}
          </div>
        }
      >
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : filteredReviews.length === 0 ? (
          <StatePanel
            type="empty"
            title="No reviews in this view"
            message="New player reviews submitted from the homepage will appear here for approval."
          />
        ) : (
          <div className="space-y-3">
            {filteredReviews.map((review) => {
              const id = review._id || review.id || '';
              const isBusy = busyId === id;
              return (
                <div
                  key={id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-black text-emerald-800">
                        {review.name.trim().charAt(0).toUpperCase() || 'P'}
                      </span>
                      <p className="text-sm font-bold text-slate-900">{review.name}</p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            size={13}
                            className={
                              idx < review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-100 text-slate-200'
                            }
                          />
                        ))}
                      </div>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize',
                          review.status === 'approved' && 'bg-emerald-100 text-emerald-800',
                          review.status === 'pending' && 'bg-amber-100 text-amber-800',
                          review.status === 'rejected' && 'bg-rose-100 text-rose-700'
                        )}
                      >
                        {review.status}
                      </span>
                      {review.createdAt && (
                        <span className="text-xs text-slate-400">
                          {formatDate(review.createdAt.slice(0, 10))}
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 flex items-start gap-2 text-sm text-slate-600">
                      <MessageSquareQuote size={16} className="mt-0.5 shrink-0 text-slate-300" />
                      <span>{review.comment}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {review.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(id, 'approved')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={14} />
                        Approve
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(id, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        <XCircle size={14} />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(id)}
                      aria-label="Delete review"
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminSectionCard>
    </div>
  );
}
