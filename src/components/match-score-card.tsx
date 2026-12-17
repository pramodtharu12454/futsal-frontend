import { CircleDot, MapPin, Radio, Trophy } from 'lucide-react';
import Link from 'next/link';

import { cn, formatDate, formatTime } from '@/lib/format';
import type { Match } from '@/lib/types';

import { FormatBadge, StatusBadge } from './ui';

export function MatchScoreCard({
  match,
  compact = false,
}: {
  match: Match;
  compact?: boolean;
}) {
  const isLive = match.status === 'live';

  return (
    <div
      className={cn(
        'surface-card card-hover relative overflow-hidden',
        isLive && 'border-rose-200'
      )}
    >
      {isLive && <div className="absolute inset-x-0 top-0 h-1 bg-live-500" />}
      <div className={cn('p-5', isLive && 'pt-6')}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={match.status} />
            <FormatBadge format={match.format} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {match.title}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <p className="text-right text-sm font-black leading-tight text-ink-950 sm:text-base">
            {match.teamA}
          </p>
          <div
            className={cn(
              'score-tile px-3 py-2 text-center font-black tabular-nums text-white',
              isLive ? 'bg-live-500' : 'bg-ink-950'
            )}
          >
            <span className="text-xl sm:text-2xl">
              {match.scoreA} – {match.scoreB}
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wide text-white/70">
              {match.periodOrMinute}
            </span>
          </div>
          <p className="text-sm font-black leading-tight text-ink-950 sm:text-base">
            {match.teamB}
          </p>
        </div>

        {!compact && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-emerald-700" />
              {match.pitchName}
            </span>
            {match.scheduledDate && (
              <span className="flex items-center gap-1.5">
                <CircleDot size={14} className="text-emerald-700" />
                {formatDate(match.scheduledDate)}{' '}
                {match.scheduledTime && `· ${formatTime(match.scheduledTime)}`}
              </span>
            )}
          </div>
        )}

        {match.tournamentTitle && (
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
            <Trophy size={13} className="text-amber-500" />
            {match.tournamentTitle}
          </div>
        )}

        {isLive && (
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-live-600">
            <Radio size={13} className="animate-pulse" />
            Live now
          </div>
        )}
      </div>
    </div>
  );
}

export function MatchFixtureRow({ match }: { match: Match }) {
  return (
    <div className="flex flex-col gap-2 border-b border-slate-100 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <StatusBadge status={match.status} />
        <div>
          <p className="text-sm font-bold text-ink-950">
            {match.teamA} <span className="text-slate-400">vs</span> {match.teamB}
          </p>
          <p className="text-xs text-slate-500">
            {formatDate(match.scheduledDate)} ·{' '}
            {match.scheduledTime ? formatTime(match.scheduledTime) : 'TBA'} ·{' '}
            {match.pitchName}
          </p>
        </div>
      </div>
      <p className="pl-24 text-sm font-black tabular-nums text-ink-900 sm:pl-0">
        {match.status === 'scheduled' ? 'vs' : `${match.scoreA} – ${match.scoreB}`}
      </p>
    </div>
  );
}

export function TournamentCard({
  tournament,
  href,
}: {
  tournament: import('@/lib/types').Tournament;
  href?: string;
}) {
  const body = (
    <>
      <div className="h-1 w-full rounded-t-2xl bg-gradient-to-r from-amber-400 via-emerald-300 to-sky-400" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <StatusBadge status={tournament.status} />
          <h3 className="mt-3 text-lg font-black leading-tight text-ink-950">
            {tournament.title}
          </h3>
        </div>
        <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-800">
          {tournament.format}
        </span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-slate-600">
        {tournament.description}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
        <span>
          <span className="block font-bold text-ink-900">
            {formatDate(tournament.startDate)}
          </span>
          Starts
        </span>
        <span>
          <span className="block font-bold text-ink-900">
            {tournament.teamsCount} teams
          </span>
          {tournament.venue || 'Club venue'}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {tournament.teams.slice(0, 4).map((team) => (
          <span
            key={team}
            className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800"
          >
            {team}
          </span>
        ))}
        {tournament.teams.length > 4 && (
          <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
            +{tournament.teams.length - 4} more
          </span>
        )}
      </div>
    </>
  );

  const className = 'surface-card card-hover overflow-hidden p-5';

  if (!href) {
    return <div className={className}>{body}</div>;
  }

  return (
    <Link href={href} className={`${className} block`}>
      {body}
    </Link>
  );
}
