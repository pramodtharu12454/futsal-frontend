'use client';

import { ArrowRight, CalendarClock, Radio, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { MatchFixtureRow, MatchScoreCard } from '@/components/match-score-card';
import { Panel, SectionHeading, StatePanel } from '@/components/ui';
import { cn, formatDateTime } from '@/lib/format';
import type { Format, Match } from '@/lib/types';
import { useLiveData } from '@/lib/use-live-data';

type FormatFilter = Format | 'all';

export default function LivePage() {
  const [format, setFormat] = useState<FormatFilter>('all');
  const liveFeed = useLiveData<{ matches: Match[] }>('/matches/live');
  const allFeed = useLiveData<{ matches: Match[] }>('/matches');

  const filterMatch = (match: Match) =>
    format === 'all' || match.format === format;

  const liveMatches = (liveFeed.data?.matches || []).filter(filterMatch);
  const allMatches = (allFeed.data?.matches || []).filter(filterMatch);
  const scheduled = allMatches.filter((match) => match.status === 'scheduled');
  const finished = allMatches.filter((match) => match.status === 'finished');
  const refreshing = liveFeed.loading || allFeed.loading;

  return (
    <div className="page-shell py-12">
      <section className="hero-panel mb-10 flex flex-col gap-5 rounded-3xl border border-white/10 p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-rose-300">
            <Radio size={14} className="animate-pulse" />
            Live matches hub
          </p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            Every score, straight from the court
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Live scores and fixtures for 5-a-side and 7-a-side futsal. Updates
            arrive automatically when an admin changes a match.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <button
            type="button"
            onClick={() => {
              liveFeed.refresh();
              allFeed.refresh();
            }}
            className="btn-secondary btn-ghost"
          >
            <RefreshCw size={15} className={cn(refreshing && 'animate-spin')} />
            Refresh now
          </button>
          <p className="text-[11px] text-slate-400">
            {liveFeed.lastUpdated
              ? `Updated ${formatDateTime(liveFeed.lastUpdated.toISOString())}`
              : 'Connecting to live updates...'}
          </p>
        </div>
      </section>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(['all', '5v5', '7v7'] as FormatFilter[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFormat(option)}
              className={cn(
                'rounded-lg px-4 py-2 text-xs font-black transition',
                format === option
                  ? 'bg-ink-950 text-emerald-300'
                  : 'text-slate-500 hover:text-emerald-800'
              )}
            >
              {option === 'all'
                ? 'All formats'
                : option === '5v5'
                  ? '5-a-side'
                  : '7-a-side'}
            </button>
          ))}
        </div>
        <Link href="/tournaments" className="btn-secondary">
          Tournament hub <ArrowRight size={15} />
        </Link>
      </div>

      <section>
        <SectionHeading
          eyebrow="On court"
          title="Live right now"
          description="Score, period or minute, format and venue for every active match."
        />
        {liveFeed.loading && !liveFeed.data ? (
          <StatePanel type="loading" title="Loading live scores..." />
        ) : liveFeed.error ? (
          <StatePanel type="error" title="Live feed unavailable" message={liveFeed.error} />
        ) : liveMatches.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {liveMatches.map((match) => (
              <MatchScoreCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <StatePanel
            type="empty"
            title="No live matches right now"
            message="Check the fixtures below for the next kickoff."
          />
        )}
      </section>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Coming up"
          title="Scheduled fixtures"
          description="Friendlies, league rounds and tournament group matches."
        />
        {allFeed.loading && !allFeed.data ? (
          <StatePanel type="loading" title="Loading fixtures..." />
        ) : scheduled.length ? (
          <Panel className="p-5">
            {scheduled.map((match) => (
              <MatchFixtureRow key={match.id} match={match} />
            ))}
          </Panel>
        ) : (
          <StatePanel type="empty" title="No scheduled fixtures" />
        )}
      </section>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Final whistles"
          title="Recent results"
          description="Completed matches from club sessions and tournaments."
        />
        {finished.length ? (
          <Panel className="p-5">
            {finished.slice(0, 10).map((match) => (
              <MatchFixtureRow key={match.id} match={match} />
            ))}
          </Panel>
        ) : (
          <StatePanel
            type="empty"
            title="No results posted yet"
            message="Finished matches will appear here automatically."
          />
        )}
      </section>

      <div className="mt-12 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
        <CalendarClock size={16} className="text-emerald-600" />
        Scores refresh every 15 seconds and immediately after an admin update.
      </div>
    </div>
  );
}
