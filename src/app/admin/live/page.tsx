'use client';

import {
  CalendarClock,
  CheckCircle2,
  Radio,
  RefreshCw,
  Save,
  Trophy,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import {
  AdminMetricCard,
  AdminNotice,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { FormatBadge, StatePanel, StatusBadge } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch, apiPost } from '@/lib/api';
import { cn, formatDate, formatDateTime, nextDateKeys } from '@/lib/format';
import type { Format, Match, Pitch, Tournament } from '@/lib/types';
import { useLiveData } from '@/lib/use-live-data';

type MatchDraft = {
  scoreA: string;
  scoreB: string;
  periodOrMinute: string;
  status: Match['status'];
};

const emptyMatch = {
  title: 'Friendly Match',
  format: '5v5' as Format,
  teamA: '',
  teamB: '',
  pitchName: '',
  tournamentId: '',
  scheduledDate: nextDateKeys(1)[0],
  scheduledTime: '18:00',
};

export default function AdminLivePage() {
  const feed = useLiveData<{ matches: Match[] }>('/matches');
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [form, setForm] = useState(emptyMatch);
  const [drafts, setDrafts] = useState<Record<string, MatchDraft>>({});
  const [statusFilter, setStatusFilter] = useState<Match['status'] | 'all'>('all');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ tournaments: Tournament[] }>('/tournaments'),
      apiFetch<{ pitches: Pitch[] }>('/pitches?includeInactive=true'),
    ])
      .then(([tournamentResult, pitchResult]) => {
        setTournaments(tournamentResult.tournaments);
        setPitches(pitchResult.pitches);
        setForm((current) => ({
          ...current,
          pitchName: current.pitchName || pitchResult.pitches[0]?.name || '',
        }));
      })
      .catch((caught) => {
        setError(caught instanceof Error ? caught.message : 'Unable to load options');
      });
  }, []);

  useEffect(() => {
    const matches = feed.data?.matches || [];
    setDrafts((current) => {
      const next = { ...current };
      for (const match of matches) {
        if (!next[match.id]) {
          next[match.id] = {
            scoreA: String(match.scoreA),
            scoreB: String(match.scoreB),
            periodOrMinute: match.periodOrMinute,
            status: match.status,
          };
        }
      }
      return next;
    });
  }, [feed.data]);

  const createMatch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      await apiPost('/matches', {
        ...form,
        tournamentId: form.tournamentId || undefined,
      });
      setNotice(`${form.teamA} vs ${form.teamB} added to the schedule.`);
      setForm({ ...emptyMatch, pitchName: form.pitchName });
      await feed.refresh();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : 'Unable to create match'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateMatch = async (match: Match) => {
    const draft = drafts[match.id];
    if (!draft) return;
    setError(null);
    setNotice(null);

    try {
      await apiPatch(`/matches/${match.id}/live`, {
        scoreA: Number(draft.scoreA),
        scoreB: Number(draft.scoreB),
        periodOrMinute: draft.periodOrMinute,
        status: draft.status,
      });
      setNotice(`${match.teamA} vs ${match.teamB} updated.`);
      setDrafts((current) => {
        const next = { ...current };
        delete next[match.id];
        return next;
      });
      await feed.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update match');
    }
  };

  const allMatches = feed.data?.matches || [];
  const matches = allMatches.filter(
    (match) => statusFilter === 'all' || match.status === statusFilter
  );
  const liveCount = allMatches.filter((match) => match.status === 'live').length;
  const scheduledCount = allMatches.filter(
    (match) => match.status === 'scheduled'
  ).length;
  const finishedCount = allMatches.filter(
    (match) => match.status === 'finished'
  ).length;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Broadcast desk"
        title="Live scores & fixtures"
        description="Create matches, start or finish them and push score updates to every connected viewer."
        actions={
          <button type="button" onClick={feed.refresh} className="btn-secondary">
            <RefreshCw size={15} className={cn(feed.loading && 'animate-spin')} />
            Refresh
          </button>
        }
        meta={[
          { label: 'live', value: liveCount, tone: 'live' },
          { label: 'scheduled', value: scheduledCount },
          { label: 'finished', value: finishedCount },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          label="Live now"
          value={liveCount}
          note="Broadcasting to the public live page"
          icon={Radio}
          tone="rose"
        />
        <AdminMetricCard
          label="Scheduled"
          value={scheduledCount}
          note="Ready for kickoff"
          icon={CalendarClock}
          tone="sky"
        />
        <AdminMetricCard
          label="Finished"
          value={finishedCount}
          note="Archived match results"
          icon={CheckCircle2}
          tone="emerald"
        />
        <AdminMetricCard
          label="Tournaments linked"
          value={new Set(allMatches.map((match) => match.tournamentId).filter(Boolean)).size}
          note="Fixtures attached to competitions"
          icon={Trophy}
          tone="amber"
        />
      </div>

      {notice && <AdminNotice type="success">{notice}</AdminNotice>}
      {error && <AdminNotice type="error">{error}</AdminNotice>}

      <AdminSectionCard
        eyebrow="Sync status"
        title="Broadcast channel"
        description={
          feed.lastUpdated
            ? `Last synced ${formatDateTime(feed.lastUpdated.toISOString())}`
            : 'Syncing with the live match feed...'
        }
        action={
          <span className="flex items-center gap-2 rounded-full border border-rose-200 bg-live-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-live-700">
            <Radio size={12} className="animate-pulse" />
            {liveCount} live right now
          </span>
        }
        className="my-5"
      >
        <p className="text-xs leading-relaxed text-slate-600">
          Every score update is broadcast over server-sent events, with polling as a
          fallback. Use the filters below to focus on live, scheduled or finished
          fixtures.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['all', 'live', 'scheduled', 'finished'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-wider transition',
                statusFilter === option
                  ? 'border-ink-950 bg-ink-950 text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        eyebrow="Fixture setup"
        title="Create a match"
        description="New fixtures can join a tournament or run as a friendly."
        className="mb-8"
      >
        <h2 className="text-base font-black text-slate-950">Create a match</h2>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={createMatch}
        >
          <div>
            <label className="field-label" htmlFor="matchTitle">
              Match title
            </label>
            <input
              id="matchTitle"
              className="field"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="matchFormat">
              Format
            </label>
            <select
              id="matchFormat"
              className="field"
              value={form.format}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  format: event.target.value as Format,
                }))
              }
            >
              <option value="5v5">5-a-side</option>
              <option value="7v7">7-a-side</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentSelect">
              Tournament (optional)
            </label>
            <select
              id="tournamentSelect"
              className="field"
              value={form.tournamentId}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  tournamentId: event.target.value,
                }))
              }
            >
              <option value="">Friendly / league</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="matchPitch">
              Venue / pitch
            </label>
            <input
              id="matchPitch"
              required
              list="pitch-options"
              className="field"
              value={form.pitchName}
              onChange={(event) =>
                setForm((current) => ({ ...current, pitchName: event.target.value }))
              }
            />
            <datalist id="pitch-options">
              {pitches.map((pitch) => (
                <option key={pitch._id} value={pitch.name} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="field-label" htmlFor="teamA">
              Team A
            </label>
            <input
              id="teamA"
              required
              className="field"
              value={form.teamA}
              onChange={(event) =>
                setForm((current) => ({ ...current, teamA: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="teamB">
              Team B
            </label>
            <input
              id="teamB"
              required
              className="field"
              value={form.teamB}
              onChange={(event) =>
                setForm((current) => ({ ...current, teamB: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="matchDate">
              Date
            </label>
            <input
              id="matchDate"
              type="date"
              className="field"
              value={form.scheduledDate}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  scheduledDate: event.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="matchTime">
              Time
            </label>
            <input
              id="matchTime"
              type="time"
              className="field"
              value={form.scheduledTime}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  scheduledTime: event.target.value,
                }))
              }
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto"
            >
              {submitting ? 'Creating...' : 'Create match'}
            </button>
          </div>
        </form>
      </AdminSectionCard>

      {feed.loading && !feed.data ? (
        <StatePanel type="loading" title="Loading matches..." />
      ) : feed.error ? (
        <StatePanel type="error" title="Unable to load matches" message={feed.error} />
      ) : matches.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {matches.map((match) => {
            const draft = drafts[match.id];
            return (
              <AdminSectionCard
                key={match.id}
                eyebrow={match.tournamentTitle || match.title}
                title={`${match.teamA} vs ${match.teamB}`}
                description={`${match.title} · ${match.pitchName} · ${formatDate(match.scheduledDate)} ${match.scheduledTime}`}
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={match.status} />
                    <FormatBadge format={match.format} />
                    <p className="text-2xl font-black tabular-nums text-ink-950">
                      {match.scoreA} – {match.scoreB}
                    </p>
                  </div>
                }
              >
                {draft && (
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-4">
                    <div>
                      <label className="field-label" htmlFor={`scoreA-${match.id}`}>
                        Team A
                      </label>
                      <input
                        id={`scoreA-${match.id}`}
                        type="number"
                        min={0}
                        className="field field-compact-input"
                        value={draft.scoreA}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [match.id]: {
                              ...draft,
                              scoreA: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor={`scoreB-${match.id}`}>
                        Team B
                      </label>
                      <input
                        id={`scoreB-${match.id}`}
                        type="number"
                        min={0}
                        className="field field-compact-input"
                        value={draft.scoreB}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [match.id]: {
                              ...draft,
                              scoreB: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="field-label" htmlFor={`period-${match.id}`}>
                        Period / minute
                      </label>
                      <input
                        id={`period-${match.id}`}
                        className="field field-compact-input"
                        placeholder="e.g. 23' or 2nd half"
                        value={draft.periodOrMinute}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [match.id]: {
                              ...draft,
                              periodOrMinute: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="field-label" htmlFor={`status-${match.id}`}>
                        Match status
                      </label>
                      <select
                        id={`status-${match.id}`}
                        className="field field-compact-input"
                        value={draft.status}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [match.id]: {
                              ...draft,
                              status: event.target.value as Match['status'],
                            },
                          }))
                        }
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="live">Live</option>
                        <option value="finished">Finished</option>
                      </select>
                    </div>
                    <div className="col-span-2 flex items-end">
                      <button
                        type="button"
                        onClick={() => updateMatch(match)}
                        className="btn-primary btn-compact w-full"
                      >
                        <Save size={14} />
                        Push update
                      </button>
                    </div>
                  </div>
                )}
              </AdminSectionCard>
            );
          })}
        </div>
      ) : (
        <StatePanel type="empty" title="No matches yet" />
      )}

      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Radio size={14} className="text-rose-500" />
        Every score update is broadcast to the public live page over server-sent
        events, with 15-second polling as a fallback.
      </p>
    </div>
  );
}
