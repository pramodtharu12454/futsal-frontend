'use client';

import { Check, ClipboardList, Ellipsis, RefreshCw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import {
  AdminMetricCard,
  AdminNotice,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { FormatBadge, StatePanel, StatusBadge } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch } from '@/lib/api';
import {
  cn,
  formatDate,
  formatDateTime,
  formatMoney,
  formatTime,
} from '@/lib/format';
import type { Booking } from '@/lib/types';

function BookingActions({
  booking,
  busy,
  onCancel,
  onUpdateStatus,
}: {
  booking: Booking;
  busy: boolean;
  onCancel: (booking: Booking) => void;
  onUpdateStatus: (
    booking: Booking,
    status: 'pending' | 'confirmed' | 'completed'
  ) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = booking.status === 'pending' || booking.status === 'confirmed';

  return (
    <div className="relative inline-flex justify-end">
      <button
        type="button"
        aria-label={`Actions for ${booking.teamName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
      >
        <Ellipsis size={18} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl">
          {booking.status === 'confirmed' && (
            <button type="button" role="menuitem" onClick={() => { setOpen(false); onUpdateStatus(booking, 'pending'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-amber-50">
              Mark pending
            </button>
          )}
          {booking.status === 'pending' && (
            <button type="button" role="menuitem" onClick={() => { setOpen(false); onUpdateStatus(booking, 'confirmed'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-emerald-50">
              <Check size={15} /> Mark confirmed
            </button>
          )}
          {active && (
            <>
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onUpdateStatus(booking, 'completed'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-sky-50">
                <Check size={15} /> Mark completed
              </button>
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onCancel(booking); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">
                <X size={15} /> Cancel booking
              </button>
            </>
          )}
          {!active && <p className="px-3 py-2 text-xs text-slate-500">No actions available</p>}
        </div>
      )}
    </div>
  );
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiFetch<{ bookings: Booking[] }>(
        `/bookings${status ? `?status=${status}` : ''}`
      );
      setBookings(result.bookings);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load bookings');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (booking: Booking) => {
    setCancellingId(booking.id);
    setNotice(null);
    setError(null);

    try {
      await apiPatch(`/bookings/${booking.id}/cancel`);
      setNotice(`${booking.teamName} booking cancelled and slot reopened.`);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : 'Cancellation failed'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const updateStatus = async (
    booking: Booking,
    nextStatus: 'pending' | 'confirmed' | 'completed'
  ) => {
    setCancellingId(booking.id);
    setNotice(null);
    setError(null);

    try {
      await apiPatch(`/bookings/${booking.id}/status`, { status: nextStatus });
      setNotice(`${booking.teamName} booking marked ${nextStatus}.`);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : 'Status update failed'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const active = bookings.filter((booking) =>
    ['pending', 'confirmed'].includes(booking.status)
  );
  const pending = bookings.filter((booking) => booking.status === 'pending');
  const cancelled = bookings.filter((booking) => booking.status === 'cancelled').length;
  const completed = bookings.filter((booking) => booking.status === 'completed');
  const revenue = [...confirmed, ...completed].reduce(
    (sum, booking) => sum + booking.totalAmount,
    0
  );
  const average = confirmed.length + completed.length
    ? Math.round(revenue / (confirmed.length + completed.length))
    : 0;

  const normalizedQuery = query.trim().toLowerCase();
  const visibleBookings = normalizedQuery
    ? bookings.filter((booking) =>
        [
          booking.teamName,
          booking.playerName,
          booking.pitchName,
          booking.user?.name,
          booking.user?.email,
          booking.contactPhone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      )
    : bookings;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Reservations"
        title="All bookings"
        description="Search reservations and manage pending, confirmed, completed and cancelled bookings."
        actions={
          <button type="button" onClick={load} className="btn-secondary">
            <RefreshCw size={15} className={cn(loading && 'animate-spin')} />
            Refresh
          </button>
        }
        meta={[
          { label: 'records', value: bookings.length },
          { label: 'confirmed', value: confirmed.length },
          { label: 'pending', value: pending.length },
          { label: 'cancelled', value: cancelled },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          label="Shown"
          value={visibleBookings.length}
          note={`${bookings.length} loaded from the API`}
          icon={ClipboardList}
        />
        <AdminMetricCard
          label="Confirmed"
          value={confirmed.length}
          note={`${active.length} pending or confirmed`}
          icon={ClipboardList}
          tone="sky"
        />
        <AdminMetricCard
          label="Confirmed value"
          value={formatMoney(revenue)}
          note="Confirmed and completed bookings"
          icon={ClipboardList}
          tone="amber"
        />
        <AdminMetricCard
          label="Average booking"
          value={formatMoney(average)}
          note="Per confirmed reservation"
          icon={ClipboardList}
          tone="ink"
        />
      </div>

      {notice && <AdminNotice type="success">{notice}</AdminNotice>}
      {error && <AdminNotice type="error">{error}</AdminNotice>}

      <AdminSectionCard
        eyebrow="Filters"
        title="Find a reservation"
        description="Filter by booking status or search team, player, pitch and contact details."
        className="my-5"
        bodyClassName="grid gap-3 p-5 sm:grid-cols-[220px_1fr]"
      >
        <div>
          <label className="field-label" htmlFor="bookingStatus">
            Status
          </label>
          <select
            id="bookingStatus"
            className="field"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="bookingSearch">
            Search bookings
          </label>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="bookingSearch"
              className="field field-search"
              placeholder="Team, player, pitch or phone"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
      </AdminSectionCard>

      {loading && !bookings.length ? (
        <StatePanel type="loading" title="Loading bookings..." />
      ) : visibleBookings.length ? (
        <AdminSectionCard
          eyebrow="Ledger"
          title="Reservation records"
          description={`${visibleBookings.length} of ${bookings.length} bookings shown.`}
          bodyClassName="p-0"
        >
          <div className="space-y-3 p-3">
            {visibleBookings.map((booking) => (
              <article key={booking.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="min-w-0">
                    <p className="break-words text-base font-black text-ink-950">{booking.teamName}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-400">Reservation details</p>
                  </div>
                  <BookingActions
                    booking={booking}
                    busy={cancellingId === booking.id}
                    onCancel={cancel}
                    onUpdateStatus={updateStatus}
                  />
                </div>
                <div className="mt-3 space-y-2.5 text-sm">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Player / captain</span>
                    <span className="break-words font-semibold text-slate-800 sm:text-right">{booking.playerName || 'Not provided'}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Contact phone</span>
                    <span className="break-all font-semibold text-slate-800 sm:text-right">{booking.contactPhone}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Booked by</span>
                    <span className="break-words font-semibold text-slate-800 sm:text-right">{booking.user?.name || 'Unknown'}{booking.user?.email ? ` · ${booking.user.email}` : ''}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Pitch</span>
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-slate-800 sm:justify-end">{booking.pitchName}<FormatBadge format={booking.pitchFormat} /></span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Date</span>
                    <span className="font-semibold text-slate-800 sm:text-right">{formatDate(booking.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Time</span>
                    <span className="font-semibold text-slate-800 sm:text-right">{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Amount</span>
                    <span className="font-black text-emerald-700 sm:text-right">{formatMoney(booking.totalAmount)}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Status</span>
                    <span className="sm:text-right"><StatusBadge status={booking.status} /></span>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Booked at</span>
                    <span className="text-slate-600 sm:text-right">{formatDateTime(booking.createdAt)}</span>
                  </div>
                  {booking.notes && (
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">Notes</span>
                      <span className="whitespace-pre-wrap break-words text-slate-700 sm:max-w-[70%] sm:text-right">{booking.notes}</span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </AdminSectionCard>
      ) : (
        <StatePanel
          type="empty"
          title="No bookings found"
          message="Bookings appear here as soon as players confirm open slots."
          action={<ClipboardList size={22} className="text-slate-300" />}
        />
      )}
    </div>
  );
}
