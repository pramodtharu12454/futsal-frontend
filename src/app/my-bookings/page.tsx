'use client';

import { CalendarDays, MapPin, Ticket, Users } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { AuthGuard } from '@/components/auth-guard';
import { FormatBadge, Panel, StatePanel, StatusBadge } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch } from '@/lib/api';
import { cn, dateKeyLocal, formatDate, formatMoney, formatTime } from '@/lib/format';
import type { Booking } from '@/lib/types';

function BookingCard({
  booking,
  onCancel,
  cancelling,
}: {
  booking: Booking;
  onCancel: (booking: Booking) => void;
  cancelling: boolean;
}) {
  return (
    <Panel className="card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Ticket size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="break-words font-black text-slate-950">{booking.teamName}</p>
            <StatusBadge status={booking.status} />
            <FormatBadge format={booking.pitchFormat} />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <CalendarDays size={14} className="text-emerald-600" />
            {formatDate(booking.date, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
            {' · '}
            {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin size={14} className="text-emerald-600" />
            <span className="break-words">{booking.pitchName}</span>
            {booking.turfType ? ` · ${booking.turfType}` : ''}
          </p>
          {booking.playerName && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Users size={14} className="text-emerald-600" />
              {booking.playerName}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
        <p className="text-lg font-black text-emerald-700">
          {formatMoney(booking.totalAmount)}
        </p>
        {booking.canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => onCancel(booking)}
            className="btn-secondary btn-compact btn-danger-text"
          >
            {cancelling ? 'Cancelling...' : 'Cancel booking'}
          </button>
        )}
      </div>
    </Panel>
  );
}

function MyBookingsContent() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiFetch<{ bookings: Booking[] }>('/bookings/my');
      setBookings(result.bookings);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to load bookings'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (booking: Booking) => {
    setCancellingId(booking.id);
    setNotice(null);
    setError(null);

    try {
      await apiPatch(`/bookings/${booking.id}/cancel`);
      setNotice(`${booking.teamName} booking cancelled. The slot is open again.`);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Cancellation failed'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const today = dateKeyLocal(new Date());
  const upcoming = bookings.filter(
    (booking) =>
      ['pending', 'confirmed'].includes(booking.status) && booking.date >= today
  );
  const past = bookings.filter(
    (booking) =>
      !['pending', 'confirmed'].includes(booking.status) || booking.date < today
  );

  return (
    <div className="page-shell py-12">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-700">
            Your court time
          </p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">My bookings</h1>
          <p className="mt-2 text-sm text-slate-600">
            Upcoming games, past matches and cancellations in one place.
          </p>
        </div>
        <Link href="/book" className="btn-primary self-start">
          <CalendarDays size={16} />
          Book another pitch
        </Link>
      </div>

      {notice && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <StatePanel type="loading" title="Loading your bookings..." />
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-lg font-black text-slate-900">
              Upcoming ({upcoming.length})
            </h2>
            {upcoming.length ? (
              <div className="grid gap-4">
                {upcoming.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={cancel}
                    cancelling={cancellingId === booking.id}
                  />
                ))}
              </div>
            ) : (
              <StatePanel
                type="empty"
                title="No upcoming bookings"
                message="Your next futsal session is one click away."
                action={
                  <Link href="/book" className="btn-secondary">
                    Browse open slots
                  </Link>
                }
              />
            )}
          </section>

          <section>
            <h2 className="mb-4 text-lg font-black text-slate-900">
              Past & cancelled ({past.length})
            </h2>
            {past.length ? (
              <div className={cn('grid gap-4 opacity-90')}>
                {past.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={cancel}
                    cancelling={cancellingId === booking.id}
                  />
                ))}
              </div>
            ) : (
              <StatePanel type="empty" title="Nothing here yet" />
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <AuthGuard>
      <MyBookingsContent />
    </AuthGuard>
  );
}
