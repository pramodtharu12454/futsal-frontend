'use client';

import { CalendarDays, MapPin, RefreshCw, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { MatchFixtureRow } from '@/components/match-score-card';
import { FormatBadge, Panel, StatePanel, StatusBadge } from '@/components/ui';
import { cn, formatDate, formatDateTime } from '@/lib/format';
import type { Tournament } from '@/lib/types';
import { useLiveData } from '@/lib/use-live-data';

type StatusFilter = 'all' | Tournament['status'];

export default function TournamentsPage() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const feed = useLiveData<{ tournaments: Tournament[] }>('/tournaments', 30000);

  const tournaments = (feed.data?.tournaments || []).filter(
    (tournament) => status === 'all' || tournament.status === status
  );

  return (
    <div className="page-shell py-12">
      <section className="mb-9 flex flex-col gap-5 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-amber-700">
            <Trophy size={14} />
            Club competitions
          </p>
          <h1 className="mt-2 text-3xl font-black text-ink-950 sm:text-4xl">
            Tournaments & standings
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Follow upcoming cups, live leagues and finished competitions with
            teams, brackets, fixtures and table positions.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button type="button" onClick={feed.refresh} className="btn-secondary">
            <RefreshCw size={15} />
            Refresh
          </button>
          <p className="text-[11px] text-slate-500">
            {feed.lastUpdated
              ? `Updated ${formatDateTime(feed.lastUpdated.toISOString())}`
              : 'Loading tournament data...'}
          </p>
        </div>
      </section>

      <div className="mb-8 flex flex-wrap gap-2">
        {(['all', 'live', 'upcoming', 'completed'] as StatusFilter[]).map(
          (option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-black capitalize transition',
                status === option
                  ? 'border-ink-950 bg-ink-950 text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
              )}
            >
              {option === 'all' ? 'All tournaments' : option}
            </button>
          )
        )}
      </div>

      {feed.loading && !feed.data ? (
        <StatePanel type="loading" title="Loading tournaments..." />
      ) : feed.error ? (
        <StatePanel type="error" title="Unable to load tournaments" message={feed.error} />
      ) : tournaments.length ? (
        <div className="space-y-10">
          {tournaments.map((tournament) => (
            <TournamentDetail key={tournament.id} tournament={tournament} />
          ))}
        </div>
      ) : (
        <StatePanel
          type="empty"
          title="No tournaments in this view"
          message="Try another status filter. New competitions appear here as soon as they are published."
        />
      )}

      <div className="hero-panel mt-14 rounded-2xl border border-white/10 p-6 text-white sm:p-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="accent-rule" />
          <p className="text-[11px] font-black uppercase tracking-[0.22em] text-emerald-300">
            Join the action
          </p>
        </div>
        <h2 className="text-2xl font-black sm:text-3xl">
          Want to use a tournament court?
        </h2>
        <p className="mt-2 max-w-xl text-sm text-slate-300">
          Book open practice slots on the same 5-a-side and 7-a-side pitches.
        </p>
        <Link href="/book" className="btn-primary mt-5">
          Check court availability
        </Link>
      </div>
    </div>
  );
}

function TournamentDetail({ tournament }: { tournament: Tournament }) {
  const liveFixtures = tournament.fixtures.filter(
    (match) => match.status === 'live'
  );
  const remainingFixtures = tournament.fixtures.filter(
    (match) => match.status !== 'live'
  );

  return (
    <article
      id={tournament.id}
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="hero-panel border-b border-white/10 p-6 text-white sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={tournament.status} />
              <FormatBadge format={tournament.format} />
            </div>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              {tournament.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              {tournament.description}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
            <p className="flex items-center gap-1.5 font-bold">
              <CalendarDays size={14} className="text-emerald-300" />
              {formatDate(tournament.startDate)} –{' '}
              {formatDate(tournament.endDate)}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-slate-300">
              <MapPin size={14} className="text-emerald-300" />
              {tournament.venue || 'Club venue'}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-slate-300">
              <Users size={14} className="text-emerald-300" />
              {tournament.teamsCount} teams
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[1.25fr_0.75fr] sm:p-7">
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-800">
              Standings
            </h3>
            {tournament.standings.length ? (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Team</th>
                      <th className="px-3 py-3 text-center">P</th>
                      <th className="px-3 py-3 text-center">W</th>
                      <th className="px-3 py-3 text-center">D</th>
                      <th className="px-3 py-3 text-center">L</th>
                      <th className="px-3 py-3 text-center">GD</th>
                      <th className="px-3 py-3 text-center">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tournament.standings.map((row) => (
                      <tr key={row.team} className="font-semibold text-slate-700">
                        <td className="px-4 py-3 text-slate-900">{row.team}</td>
                        <td className="px-3 py-3 text-center">{row.played}</td>
                        <td className="px-3 py-3 text-center">{row.won}</td>
                        <td className="px-3 py-3 text-center">{row.drawn}</td>
                        <td className="px-3 py-3 text-center">{row.lost}</td>
                        <td className="px-3 py-3 text-center">
                          {row.goalsFor - row.goalsAgainst > 0 ? '+' : ''}
                          {row.goalsFor - row.goalsAgainst}
                        </td>
                        <td className="px-3 py-3 text-center font-black text-emerald-700">
                          {row.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">
                Standings will be published when the tournament starts.
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-800">
              Bracket & fixtures
            </h3>
            {liveFixtures.length > 0 && (
              <div className="mb-3">
                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-rose-600">
                  Live bracket
                </p>
                {liveFixtures.map((match) => (
                  <MatchFixtureRow key={match.id} match={match} />
                ))}
              </div>
            )}
            {remainingFixtures.length ? (
              <div className="rounded-xl border border-slate-200 p-4">
                {remainingFixtures.map((match) => (
                  <MatchFixtureRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">
                Fixtures will be added after the draw.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-800">
              Teams
            </h3>
            <div className="flex flex-wrap gap-2">
              {tournament.teams.length ? (
                tournament.teams.map((team) => (
                  <span
                    key={team}
                    className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800"
                  >
                    {team}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">
                  Teams to be announced.
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-black uppercase tracking-wider text-slate-700">
              Competition snapshot
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Format</dt>
                <dd className="font-bold text-slate-900">
                  {tournament.format === '5v5' ? '5-a-side' : '7-a-side'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Fixtures</dt>
                <dd className="font-bold text-slate-900">
                  {tournament.fixtures.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Venue</dt>
                <dd className="text-right font-bold text-slate-900">
                  {tournament.venue || 'TBA'}
                </dd>
              </div>
            </dl>
          </div>

          <Panel className="border-emerald-200 bg-emerald-50">
            <p className="text-sm font-black text-emerald-900">
              Admin controls
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              Tournament details, teams and live scores are managed from the
              protected admin dashboard.
            </p>
            <Link
              href="/admin/tournaments"
              className="mt-3 inline-flex text-xs font-black text-emerald-700 underline"
            >
              Open admin controls
            </Link>
          </Panel>
        </div>
      </div>
    </article>
  );
}
