'use client';

import {
  CalendarCheck2,
  CalendarRange,
  CircleSlash,
  Clock3,
  RefreshCw,
  Save,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

import {
  AdminMetricCard,
  AdminNotice,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { FormatBadge, StatePanel, StatusBadge } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch, apiPost } from '@/lib/api';
import { cn, dateKeyLocal, formatDate, formatMoney, formatTime, nextDateKeys } from '@/lib/format';
import type { Format, Pitch, Slot } from '@/lib/types';

type SlotDraft = { price: string; status: 'available' | 'blocked'; blockReason: string };

const tomorrow = nextDateKeys(2);

export default function AdminSlotsPage() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [form, setForm] = useState({
    pitchId: '',
    fromDate: tomorrow[0],
    toDate: tomorrow[1],
    startTime: '07:00',
    endTime: '22:00',
    durationMinutes: '60',
    price: '',
    status: 'available' as 'available' | 'blocked',
    blockReason: '',
  });
  const [filters, setFilters] = useState({
    date: '',
    status: '',
    format: '' as Format | '',
  });
  const [drafts, setDrafts] = useState<Record<string, SlotDraft>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPitches = useCallback(async () => {
    const result = await apiFetch<{ pitches: Pitch[] }>('/pitches?includeInactive=true');
    setPitches(result.pitches);
    setForm((current) => ({
      ...current,
      pitchId: current.pitchId || result.pitches[0]?._id || '',
    }));
  }, []);

  const loadSlots = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams();
    if (filters.date) query.set('date', filters.date);
    if (filters.status) query.set('status', filters.status);
    if (filters.format) query.set('format', filters.format);

    try {
      const result = await apiFetch<{ slots: Slot[] }>(`/slots/manage?${query}`);
      setSlots(result.slots);
      setDrafts(
        Object.fromEntries(
          result.slots.map((slot) => [
            slot._id,
            {
              price: String(slot.price),
              status:
                slot.status === 'blocked'
                  ? ('blocked' as const)
                  : ('available' as const),
              blockReason: slot.blockReason || '',
            },
          ])
        )
      );
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load slots');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadPitches().catch((caught) => {
      setError(caught instanceof Error ? caught.message : 'Unable to load pitches');
    });
  }, [loadPitches]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const generate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await apiPost<{
        created: number;
        alreadyExisting: number;
      }>('/slots/bulk', {
        pitchId: form.pitchId,
        fromDate: form.fromDate,
        toDate: form.toDate,
        startTime: form.startTime,
        endTime: form.endTime,
        durationMinutes: Number(form.durationMinutes),
        price: form.price === '' ? undefined : Number(form.price),
        status: form.status,
        blockReason: form.blockReason,
      });
      setNotice(
        `${result.created} slots created. ${result.alreadyExisting} existing slots were left unchanged.`
      );
      await loadSlots();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Unable to generate slots'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const saveSlot = async (slot: Slot) => {
    const draft = drafts[slot._id];
    if (!draft) return;
    setError(null);
    setNotice(null);

    try {
      await apiPatch(`/slots/${slot._id}`, {
        price: Number(draft.price),
        status: draft.status,
        blockReason: draft.blockReason,
      });
      setNotice(`${formatDate(slot.date)} ${slot.startTime} slot updated.`);
      await loadSlots();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update slot');
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Schedule"
        title="Availability & slots"
        description="Publish dates and time blocks, set rates and block slots for maintenance."
        actions={
          <button type="button" onClick={loadSlots} className="btn-secondary">
            <RefreshCw size={15} className={cn(loading && 'animate-spin')} />
            Refresh
          </button>
        }
        meta={[
          { label: 'slots loaded', value: slots.length },
          {
            label: 'open',
            value: slots.filter((slot) => slot.status === 'available').length,
          },
          {
            label: 'blocked',
            value: slots.filter((slot) => slot.status === 'blocked').length,
          },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Available',
            value: slots.filter((slot) => slot.status === 'available').length,
            note: 'Open for player booking',
            icon: CalendarCheck2,
            tone: 'emerald' as const,
          },
          {
            label: 'Booked',
            value: slots.filter((slot) => slot.status === 'booked').length,
            note: 'Reserved by players',
            icon: Clock3,
            tone: 'sky' as const,
          },
          {
            label: 'Blocked',
            value: slots.filter((slot) => slot.status === 'blocked').length,
            note: 'Closed for maintenance',
            icon: CircleSlash,
            tone: 'rose' as const,
          },
          {
            label: 'Listed value',
            value: formatMoney(
              slots.reduce((sum, slot) => sum + slot.price, 0)
            ),
            note: 'Price total for loaded slots',
            icon: Wallet,
            tone: 'amber' as const,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <AdminMetricCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              note={stat.note}
              icon={Icon}
              tone={stat.tone}
            />
          );
        })}
      </div>

      {notice && <AdminNotice type="success">{notice}</AdminNotice>}
      {error && <AdminNotice type="error">{error}</AdminNotice>}

      <AdminSectionCard
        eyebrow="Bulk publish"
        title="Generate slots"
        description="Create a date range in one pass. Existing slots are never overwritten."
        className="my-5"
      >
        <h2 className="flex items-center gap-2 text-base font-black text-slate-950">
          <CalendarRange size={17} className="text-emerald-600" />
          Bulk generate slots
        </h2>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={generate}
        >
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="field-label" htmlFor="bulkPitch">
              Pitch / format
            </label>
            <select
              id="bulkPitch"
              required
              className="field"
              value={form.pitchId}
              onChange={(event) =>
                setForm((current) => ({ ...current, pitchId: event.target.value }))
              }
            >
              {pitches.map((pitch) => (
                <option key={pitch._id} value={pitch._id}>
                  {pitch.name} · {pitch.format === '5v5' ? '5-a-side' : '7-a-side'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="fromDate">
              From date
            </label>
            <input
              id="fromDate"
              type="date"
              required
              className="field"
              value={form.fromDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, fromDate: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="toDate">
              To date
            </label>
            <input
              id="toDate"
              type="date"
              required
              className="field"
              value={form.toDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, toDate: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="startTime">
              Start time
            </label>
            <input
              id="startTime"
              type="time"
              required
              className="field"
              value={form.startTime}
              onChange={(event) =>
                setForm((current) => ({ ...current, startTime: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="endTime">
              End time
            </label>
            <input
              id="endTime"
              type="time"
              required
              className="field"
              value={form.endTime}
              onChange={(event) =>
                setForm((current) => ({ ...current, endTime: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="duration">
              Block length
            </label>
            <select
              id="duration"
              className="field"
              value={form.durationMinutes}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  durationMinutes: event.target.value,
                }))
              }
            >
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
              <option value="90">90 minutes</option>
              <option value="120">120 minutes</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="bulkPrice">
              Override price (optional)
            </label>
            <input
              id="bulkPrice"
              type="number"
              min={0}
              className="field"
              placeholder="Use pitch rate"
              value={form.price}
              onChange={(event) =>
                setForm((current) => ({ ...current, price: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="bulkStatus">
              Slot state
            </label>
            <select
              id="bulkStatus"
              className="field"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as 'available' | 'blocked',
                }))
              }
            >
              <option value="available">Open for booking</option>
              <option value="blocked">Blocked / maintenance</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="field-label" htmlFor="blockReason">
              Block reason (shown when blocked)
            </label>
            <input
              id="blockReason"
              className="field"
              placeholder="e.g. Floodlight maintenance"
              value={form.blockReason}
              onChange={(event) =>
                setForm((current) => ({ ...current, blockReason: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={submitting || !form.pitchId}
              className="btn-primary w-full sm:w-auto"
            >
              {submitting ? 'Generating...' : 'Generate slots'}
            </button>
          </div>
        </form>
      </AdminSectionCard>

      <AdminSectionCard
        eyebrow="Filters"
        title="Refine the schedule"
        description="Narrow by date, status or format before editing prices and states."
        className="mb-5"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="filterDate">
              Date
            </label>
            <input
              id="filterDate"
              type="date"
              className="field"
              value={filters.date}
              onChange={(event) =>
                setFilters((current) => ({ ...current, date: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="filterStatus">
              Status
            </label>
            <select
              id="filterStatus"
              className="field"
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({ ...current, status: event.target.value }))
              }
            >
              <option value="">All statuses</option>
              <option value="available">Available</option>
              <option value="booked">Booked</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="filterFormat">
              Format
            </label>
            <select
              id="filterFormat"
              className="field"
              value={filters.format}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  format: event.target.value as Format | '',
                }))
              }
            >
              <option value="">All formats</option>
              <option value="5v5">5-a-side</option>
              <option value="7v7">7-a-side</option>
            </select>
          </div>
        </div>
      </AdminSectionCard>

      {loading && !slots.length ? (
        <StatePanel type="loading" title="Loading slot schedule..." />
      ) : slots.length ? (
        <AdminSectionCard
          eyebrow="Schedule board"
          title="Slot editor"
          description="Adjust price, state and block reason for each published slot."
          bodyClassName="p-0"
        >
          <div className="space-y-3 p-3">
              {slots.slice(0, 120).map((slot) => {
                const draft = drafts[slot._id];
                return (
                  <article key={slot._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="min-w-0">
                        <p className="break-words font-black text-ink-950">{slot.pitch.name}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                          <span>{formatDate(slot.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                          <span className="text-slate-300">·</span>
                          <span>{formatTime(slot.startTime)} – {formatTime(slot.endTime)}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <FormatBadge format={slot.pitch.format} />
                        <StatusBadge status={slot.status} />
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div>
                        <label className="field-label" htmlFor={`slotPrice-${slot._id}`}>Price</label>
                        <input
                          id={`slotPrice-${slot._id}`}
                          type="number"
                          min={0}
                          disabled={slot.status === 'booked'}
                          className="field"
                          value={draft?.price ?? slot.price}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [slot._id]: {
                                price: event.target.value,
                                status: current[slot._id]?.status || (slot.status === 'blocked' ? 'blocked' : 'available'),
                                blockReason: current[slot._id]?.blockReason || slot.blockReason || '',
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="field-label" htmlFor={`slotStatus-${slot._id}`}>Slot status</label>
                        {slot.status === 'booked' ? (
                          <div className="field flex items-center bg-slate-50 text-slate-500">Booked · editing locked</div>
                        ) : (
                          <select
                            id={`slotStatus-${slot._id}`}
                            className="field"
                            value={draft?.status || 'available'}
                            onChange={(event) =>
                              setDrafts((current) => ({
                                ...current,
                                [slot._id]: {
                                  price: current[slot._id]?.price || String(slot.price),
                                  status: event.target.value as 'available' | 'blocked',
                                  blockReason: current[slot._id]?.blockReason || slot.blockReason || '',
                                },
                              }))
                            }
                          >
                            <option value="available">Open for booking</option>
                            <option value="blocked">Blocked / maintenance</option>
                          </select>
                        )}
                      </div>
                      <div>
                        <label className="field-label" htmlFor={`slotReason-${slot._id}`}>Block reason</label>
                        <input
                          id={`slotReason-${slot._id}`}
                          className="field"
                          disabled={slot.status === 'booked'}
                          placeholder="Optional maintenance note"
                          value={draft?.blockReason ?? slot.blockReason ?? ''}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [slot._id]: {
                                price: current[slot._id]?.price || String(slot.price),
                                status: current[slot._id]?.status || (slot.status === 'blocked' ? 'blocked' : 'available'),
                                blockReason: event.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                      {slot.status === 'blocked' && slot.blockReason && (
                        <p className="text-xs text-slate-500">Current reason: {slot.blockReason}</p>
                      )}
                      <div className="flex justify-end pt-1">
                        {slot.status === 'booked' ? (
                          <span className="text-xs font-bold text-slate-400">Reserved slot · locked</span>
                        ) : (
                          <button type="button" onClick={() => saveSlot(slot)} className="btn-primary w-full sm:w-auto">
                            <Save size={15} /> Save slot changes
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
          {slots.length > 120 && (
            <p className="border-t border-slate-100 p-3 text-center text-xs text-slate-500">
              Showing the first 120 slots. Use filters to narrow the schedule.
            </p>
          )}
        </AdminSectionCard>
      ) : (
        <StatePanel
          type="empty"
          title="No slots match these filters"
          message="Generate a date range above or clear the filters."
        />
      )}

      <AdminNotice type="info">
        Tip: 07:00–22:00 with 60-minute blocks creates 15 slots per date; 90-minute
        blocks create 10. Existing slots are never overwritten. Today is{' '}
        {dateKeyLocal(new Date())}.
      </AdminNotice>
    </div>
  );
}
