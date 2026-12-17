'use client';

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';

import { SlotCard } from '@/components/slot-card';
import { FormatBadge, Panel, StatePanel } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPost } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import {
  cn,
  formatDate,
  formatMoney,
  formatTime,
  nextDateKeys,
  relativeLabel,
} from '@/lib/format';
import type { Booking, Format, Pitch, Slot } from '@/lib/types';

const dateOptions = nextDateKeys(14);

function BookingFlow() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialFormat = searchParams.get('format');
  const requestedSlotId = searchParams.get('slot');
  const [format, setFormat] = useState<Format>(
    initialFormat === '7v7' ? '7v7' : '5v5'
  );
  const [pitchId, setPitchId] = useState(searchParams.get('pitch') || '');
  const [date, setDate] = useState(() => {
    const requested = searchParams.get('date');
    return requested && dateOptions.includes(requested)
      ? requested
      : nextDateKeys(1)[0];
  });
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [loadingPitches, setLoadingPitches] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Booking | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [details, setDetails] = useState({
    teamName: '',
    contactPhone: user?.phone || '',
    playerName: user?.name || '',
    notes: '',
  });

  useEffect(() => {
    let active = true;
    setLoadingPitches(true);

    apiFetch<{ pitches: Pitch[] }>(`/pitches?format=${format}`)
      .then((result) => {
        if (!active) return;
        setPitches(result.pitches);
        setPitchId((current) =>
          result.pitches.some((pitch) => pitch._id === current)
            ? current
            : result.pitches[0]?._id || ''
        );
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : 'Unable to load pitches'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingPitches(false);
      });

    return () => {
      active = false;
    };
  }, [format, reloadKey]);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setSelectedSlot(null);

    const query = new URLSearchParams({ date, format });
    if (pitchId) query.set('pitchId', pitchId);

    apiFetch<{ slots: Slot[] }>(`/slots?${query.toString()}`)
      .then((result) => {
        if (active) {
          setSlots(result.slots);
          if (requestedSlotId) {
            setSelectedSlot(
              result.slots.find((slot) => slot._id === requestedSlotId) || null
            );
          }
        }
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : 'Unable to load slots'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [date, format, pitchId, reloadKey, requestedSlotId]);

  useEffect(() => {
    setDetails((current) => ({
      ...current,
      contactPhone: current.contactPhone || user?.phone || '',
      playerName: current.playerName || user?.name || '',
    }));
  }, [user]);

  const selectedPitch = useMemo(
    () => pitches.find((pitch) => pitch._id === pitchId) || null,
    [pitches, pitchId]
  );

  const sortedSlots = useMemo(
    () => [...slots].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [slots]
  );

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSlot) return;

    setSubmitting(true);
    setError(null);

    try {
      const result = await apiPost<{ booking: Booking }>('/bookings', {
        slotId: selectedSlot._id,
        teamName: details.teamName.trim(),
        contactPhone: details.contactPhone.trim(),
        playerName: details.playerName.trim(),
        notes: details.notes.trim(),
      });
      setConfirmation(result.booking);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      if (caught instanceof ApiRequestError) {
        const firstDetail = caught.details?.[0]?.message;
        setError(firstDetail || caught.message);
      } else {
        setError('Booking could not be confirmed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="page-shell py-14">
        <Panel className="mx-auto max-w-2xl border-emerald-200 p-8 text-center">
          <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
          <h1 className="mt-4 text-2xl font-black text-slate-950">
            Your pitch is booked
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {confirmation.teamName} · {confirmation.pitchName}
          </p>
          <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-5 text-left text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Date
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {formatDate(confirmation.date, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Time
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {formatTime(confirmation.startTime)} –{' '}
                {formatTime(confirmation.endTime)}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Total
              </p>
              <p className="mt-1 font-bold text-emerald-700">
                {formatMoney(confirmation.totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Reference
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                {confirmation.id}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/my-bookings" className="btn-primary">
              View my bookings <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setConfirmation(null);
                setSelectedSlot(null);
                setDetails((current) => ({ ...current, teamName: '' }));
              }}
            >
              Book another slot
            </button>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="hero-panel border-b border-white/10 py-10 text-white">
        <div className="page-shell">
          <p className="text-[11px] font-black uppercase tracking-[0.22em] text-emerald-300">
            Quick booking
          </p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            Find your open futsal slot
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Only admin-published dates and open slots are shown. Confirm your
            team details to reserve the court instantly.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-bold">
            {['1. Format & pitch', '2. Date', '3. Time slot', '4. Team details'].map(
              (step) => (
                <span
                  key={step}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-slate-300"
                >
                  {step}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <div className="page-shell grid min-w-0 gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <div className="min-w-0 space-y-8">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
              {error}
              <button
                type="button"
                className="ml-3 underline"
                onClick={() => setError(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          <section>
            <div className="mb-4 flex items-center gap-2">
              <CircleDot size={18} className="text-emerald-600" />
              <h2 className="text-lg font-black text-slate-950">
                1. Choose your format
              </h2>
            </div>
            <div className="flex w-fit max-w-full flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(['5v5', '7v7'] as Format[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={format === option}
                  onClick={() => setFormat(option)}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-black transition sm:px-5',
                    format === option
                      ? 'bg-ink-950 text-emerald-300'
                      : 'text-slate-500 hover:text-emerald-800'
                  )}
                >
                  {option === '5v5' ? '5-a-side (Normal)' : '7-a-side Futsal'}
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center gap-2">
              <CircleDot size={18} className="text-emerald-600" />
              <h2 className="text-lg font-black text-slate-950">
                2. Pick a pitch
              </h2>
            </div>
            {loadingPitches ? (
              <StatePanel type="loading" title="Loading pitches..." />
            ) : pitches.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {pitches.map((pitch) => (
                  <button
                    key={pitch._id}
                    type="button"
                    aria-pressed={pitchId === pitch._id}
                    onClick={() => setPitchId(pitch._id)}
                    className={cn(
                      'card-hover rounded-2xl border-2 p-4 text-left',
                      pitchId === pitch._id
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : 'border-slate-200 bg-white'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-black text-slate-900">{pitch.name}</p>
                      <FormatBadge format={pitch.format} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {pitch.turfType} · {formatMoney(pitch.pricePerSlot)}/slot
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {pitch.description}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <StatePanel type="empty" title="No active pitches for this format" />
            )}
          </section>

          <section>
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={18} className="text-emerald-600" />
              <h2 className="text-lg font-black text-slate-950">
                3. Select a date
              </h2>
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
              {dateOptions.map((option) => {
                const isSelected = option === date;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setDate(option)}
                    className={cn(
                      'min-w-24 shrink-0 rounded-xl border-2 px-3 py-3 text-center transition',
                      isSelected
                        ? 'border-emerald-400 bg-emerald-400 text-ink-950'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                    )}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wide opacity-80">
                      {relativeLabel(option)}
                    </span>
                    <span className="mt-1 block text-lg font-black">
                      {formatDate(option, { day: '2-digit' })}
                    </span>
                    <span className="block text-[10px] font-bold uppercase">
                      {formatDate(option, { month: 'short' })}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-emerald-600" />
                <h2 className="text-lg font-black text-slate-950">
                  4. Choose an open slot
                </h2>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {formatDate(date, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            {loadingSlots ? (
              <StatePanel type="loading" title="Checking availability..." />
            ) : sortedSlots.length ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {sortedSlots.map((slot) => (
                  <SlotCard
                    key={slot._id}
                    slot={slot}
                    selected={selectedSlot?._id === slot._id}
                    onSelect={(chosen) => {
                      setSelectedSlot(chosen);
                      setError(null);
                    }}
                  />
                ))}
              </div>
            ) : (
              <StatePanel
                type="empty"
                title="No open slots on this date"
                message="Try another date or format. New slots are published by the club admin."
              />
            )}
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Panel className="border-slate-900/10 p-5 shadow-lg">
            <div className="flex items-center gap-2">
              <UserRound size={18} className="text-emerald-600" />
              <h2 className="text-base font-black text-slate-950">
                Your booking
              </h2>
            </div>

            {selectedSlot ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
                <p className="font-black text-slate-900">
                  {selectedSlot.pitch.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(date, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-700">
                  {formatTime(selectedSlot.startTime)} –{' '}
                  {formatTime(selectedSlot.endTime)}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                  <span className="text-xs font-bold text-slate-500">
                    Slot total
                  </span>
                  <span className="text-lg font-black text-emerald-700">
                    {formatMoney(selectedSlot.price)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">
                Select an open slot to continue.
              </p>
            )}

            <form className="mt-4 space-y-3" onSubmit={submit}>
              <div>
                <label className="field-label" htmlFor="teamName">
                  Team name
                </label>
                <input
                  id="teamName"
                  required
                  minLength={2}
                  className="field"
                  placeholder="e.g. Sunday United"
                  value={details.teamName}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      teamName: event.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="contactPhone">
                  Contact phone
                </label>
                <input
                  id="contactPhone"
                  required
                  minLength={6}
                  className="field"
                  placeholder="98XXXXXXXX"
                  value={details.contactPhone}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      contactPhone: event.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="playerName">
                  Player / captain
                </label>
                <input
                  id="playerName"
                  className="field"
                  placeholder="Optional"
                  value={details.playerName}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      playerName: event.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  className="field resize-none"
                  placeholder="Optional match notes"
                  value={details.notes}
                  onChange={(event) =>
                    setDetails((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                />
              </div>

              {!user ? (
                <Link
                  href={`/login?next=${encodeURIComponent(`/book?date=${date}&format=${format}${pitchId ? `&pitch=${pitchId}` : ''}${selectedSlot ? `&slot=${selectedSlot._id}` : ''}`)}`}
                  className="btn-secondary w-full"
                >
                  Sign in to confirm <ArrowRight size={15} />
                </Link>
              ) : (
                <button
                  type="submit"
                  disabled={!selectedSlot || submitting}
                  className="btn-primary w-full"
                >
                  {submitting ? 'Reserving slot...' : 'Confirm booking'}
                  {!submitting && <ArrowRight size={15} />}
                </button>
              )}

              {user && selectedPitch && (
                <p className="text-center text-[11px] text-slate-400">
                  {selectedPitch.rules || 'Club rules apply.'}
                </p>
              )}
            </form>
          </Panel>

          <Link
            href="/"
            className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<StatePanel type="loading" title="Loading booking calendar..." />}>
      <BookingFlow />
    </Suspense>
  );
}
