'use client';

import { Activity, Gauge, Plus, Save, ShieldCheck, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

import {
  AdminMetricCard,
  AdminNotice,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { FormatBadge, StatePanel } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch, apiPost } from '@/lib/api';
import { cn, formatMoney } from '@/lib/format';
import type { Format, Pitch } from '@/lib/types';

const emptyForm = {
  name: '',
  format: '5v5' as Format,
  pricePerSlot: '1200',
  turfType: 'Artificial grass',
  description: '',
  lightingNotes: '',
  rules: '',
};

export default function AdminPitchesPage() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiFetch<{ pitches: Pitch[] }>(
        '/pitches?includeInactive=true'
      );
      setPitches(result.pitches);
      setEdits(
        Object.fromEntries(
          result.pitches.map((pitch) => [pitch._id, String(pitch.pricePerSlot)])
        )
      );
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load pitches');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      await apiPost('/pitches', {
        ...form,
        pricePerSlot: Number(form.pricePerSlot),
      });
      setForm(emptyForm);
      setNotice(`${form.name} added to the club directory.`);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Unable to create pitch'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const savePrice = async (pitch: Pitch) => {
    setError(null);
    setNotice(null);
    try {
      await apiPatch(`/pitches/${pitch._id}`, {
        pricePerSlot: Number(edits[pitch._id]),
      });
      setNotice(`${pitch.name} price updated.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update price');
    }
  };

  const toggleActive = async (pitch: Pitch) => {
    setError(null);
    setNotice(null);
    try {
      await apiPatch(`/pitches/${pitch._id}`, { isActive: !pitch.isActive });
      setNotice(`${pitch.name} ${pitch.isActive ? 'deactivated' : 'activated'}.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update pitch');
    }
  };

  const active = pitches.filter((pitch) => pitch.isActive).length;
  const fiveSide = pitches.filter((pitch) => pitch.format === '5v5').length;
  const sevenSide = pitches.length - fiveSide;
  const averageRate = pitches.length
    ? Math.round(
        pitches.reduce((sum, pitch) => sum + pitch.pricePerSlot, 0) / pitches.length
      )
    : 0;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Facilities"
        title="Pitches & formats"
        description="Create 5-a-side and 7-a-side courts, manage slot rates and keep club rules visible to players."
        meta={[
          { label: 'pitches', value: pitches.length },
          { label: 'active', value: active },
          { label: 'formats', value: `${fiveSide} + ${sevenSide}` },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          label="Total pitches"
          value={pitches.length}
          note={`${active} active · ${pitches.length - active} inactive`}
          icon={ShieldCheck}
        />
        <AdminMetricCard
          label="5-a-side courts"
          value={fiveSide}
          note="Normal compact futsal format"
          icon={Gauge}
          tone="sky"
        />
        <AdminMetricCard
          label="7-a-side courts"
          value={sevenSide}
          note="Larger futsal format"
          icon={Activity}
          tone="ink"
        />
        <AdminMetricCard
          label="Average slot rate"
          value={formatMoney(averageRate)}
          note="Across all published pitches"
          icon={Wallet}
          tone="amber"
        />
      </div>

      {notice && <AdminNotice type="success">{notice}</AdminNotice>}
      {error && <AdminNotice type="error">{error}</AdminNotice>}

      <div className="mt-5 grid gap-6 xl:grid-cols-[360px_1fr]">
        <AdminSectionCard
          eyebrow="Club setup"
          title="Add a pitch"
          description="New pitches appear in the public booking flow when active."
          className="self-start"
        >
          <form className="space-y-3" onSubmit={create}>
            <div>
              <label className="field-label" htmlFor="pitchName">
                Pitch name
              </label>
              <input
                id="pitchName"
                required
                minLength={2}
                className="field"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pitchFormat">
                Format
              </label>
              <select
                id="pitchFormat"
                className="field"
                value={form.format}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    format: event.target.value as Format,
                  }))
                }
              >
                <option value="5v5">5-a-side / Normal Futsal</option>
                <option value="7v7">7-a-side Futsal</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="pitchPrice">
                Price per slot (Rs.)
              </label>
              <input
                id="pitchPrice"
                type="number"
                min={0}
                required
                className="field"
                value={form.pricePerSlot}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    pricePerSlot: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="turfType">
                Turf type
              </label>
              <input
                id="turfType"
                className="field"
                value={form.turfType}
                onChange={(event) =>
                  setForm((current) => ({ ...current, turfType: event.target.value }))
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="lightingNotes">
                Lighting / availability
              </label>
              <input
                id="lightingNotes"
                className="field"
                value={form.lightingNotes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    lightingNotes: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pitchRules">
                Rules
              </label>
              <textarea
                id="pitchRules"
                rows={3}
                className="field resize-none"
                value={form.rules}
                onChange={(event) =>
                  setForm((current) => ({ ...current, rules: event.target.value }))
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pitchDescription">
                Description
              </label>
              <textarea
                id="pitchDescription"
                rows={3}
                className="field resize-none"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full"
            >
              <Plus size={15} />
              {submitting ? 'Saving...' : 'Create pitch'}
            </button>
          </form>
        </AdminSectionCard>

        <div>
          {loading ? (
            <StatePanel type="loading" title="Loading pitches..." />
          ) : pitches.length ? (
            <div className="grid gap-4 2xl:grid-cols-2">
              {pitches.map((pitch) => (
                <AdminSectionCard
                  key={pitch._id}
                  eyebrow={pitch.isActive ? 'Available to book' : 'Hidden from booking'}
                  title={pitch.name}
                  description={`${pitch.turfType} · ${pitch.lightingNotes || 'No lighting notes'}`}
                  action={
                    <div className="flex flex-wrap items-center gap-2">
                      <FormatBadge format={pitch.format} />
                      <span
                        className={cn(
                          'rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider',
                          pitch.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        )}
                      >
                        {pitch.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleActive(pitch)}
                        className="btn-secondary btn-compact"
                      >
                        {pitch.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  }
                >
                  {pitch.description && (
                    <p className="text-sm text-slate-600">{pitch.description}</p>
                  )}
                  {pitch.rules && (
                    <p className="mt-2 text-xs text-slate-500">{pitch.rules}</p>
                  )}

                  <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <div>
                      <label className="field-label" htmlFor={`price-${pitch._id}`}>
                        Slot rate
                      </label>
                      <input
                        id={`price-${pitch._id}`}
                        type="number"
                        min={0}
                        className="field field-rate"
                        value={edits[pitch._id] ?? pitch.pricePerSlot}
                        onChange={(event) =>
                          setEdits((current) => ({
                            ...current,
                            [pitch._id]: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => savePrice(pitch)}
                      className="btn-secondary btn-compact"
                    >
                      <Save size={14} />
                      Save rate ({formatMoney(Number(edits[pitch._id] || 0))})
                    </button>
                  </div>
                </AdminSectionCard>
              ))}
            </div>
          ) : (
            <StatePanel type="empty" title="No pitches yet" />
          )}
        </div>
      </div>
    </div>
  );
}
