'use client';

import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CircleDot,
  Radio,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { BlogSection } from '@/components/blog-section';
import { ClientReviewsSection } from '@/components/client-reviews-section';
import { ContactWhatsAppSection } from '@/components/contact-whatsapp-section';
import { FaqSection } from '@/components/faq-section';
import { GallerySection } from '@/components/gallery-section';
import { MatchScoreCard, TournamentCard } from '@/components/match-score-card';
import { PitchCard } from '@/components/pitch-card';
import { SlotCard } from '@/components/slot-card';
import { SectionHeading, StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { dateKeyLocal, formatDateFull, nextDateKeys } from '@/lib/format';
import type { Format, Match, Pitch, Slot, Tournament } from '@/lib/types';
import { useLiveData } from '@/lib/use-live-data';

type FormatFilter = Format | 'all';

export default function HomePage() {
  const [format, setFormat] = useState<FormatFilter>('all');
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [todayLabel, setTodayLabel] = useState('');

  const live = useLiveData<{ matches: Match[] }>('/matches/live');
  const tournamentsFeed = useLiveData<{ tournaments: Tournament[] }>(
    '/tournaments',
    30000
  );

  useEffect(() => {
    setTodayLabel(formatDateFull(dateKeyLocal(new Date())));
  }, []);

  useEffect(() => {
    let active = true;
    const query = format === 'all' ? '' : `?format=${format}`;

    setLoading(true);
    setError(null);

    Promise.all([
      apiFetch<{ pitches: Pitch[] }>(`/pitches${query}`),
      ...nextDateKeys(4).map((date) =>
        apiFetch<{ slots: Slot[] }>(
          `/slots?date=${date}${format === 'all' ? '' : `&format=${format}`}`
        )
      ),
    ])
      .then(([pitchResult, ...slotResults]) => {
        if (!active) return;
        setPitches(pitchResult.pitches);
        setSlots(
          slotResults
            .flatMap((result) => result.slots)
            .sort(
              (a, b) =>
                a.date.localeCompare(b.date) ||
                a.startTime.localeCompare(b.startTime)
            )
            .slice(0, 6)
        );
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : 'Unable to load club data'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [format, retry]);

  const liveMatches = live.data?.matches || [];
  const tournaments = tournamentsFeed.data?.tournaments || [];
  const openSlotsCount = useMemo(
    () => slots.filter((slot) => slot.status === 'available').length,
    [slots]
  );

  return (
    <>
      <section className="hero-panel dashboard-hero relative overflow-hidden border-b border-slate-800 text-white">
        <div className="page-shell relative grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-emerald-300">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1">
                <CircleDot size={13} />
                Club dashboard
              </span>
              <span className="text-slate-400">
                {todayLabel || 'Loading today...'}
              </span>
            </div>

            <h1 className="mt-5 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Book your pitch.
              <br />
              <span className="text-emerald-300">Follow every match.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Choose a 5-a-side or 7-a-side futsal court, grab an open slot and
              keep up with live scores and tournaments from one clean club hub.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary">
                <CalendarDays size={17} />
                Book a pitch
              </Link>
              <Link
                href="/live"
                className="btn-secondary btn-ghost"
              >
                <Radio size={17} />
                View live matches
              </Link>
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Pitches', value: pitches.length, icon: CircleDot },
                { label: 'Open slots', value: openSlotsCount, icon: CalendarCheck2 },
                { label: 'Live now', value: liveMatches.length, icon: Radio },
                { label: 'Tournaments', value: tournaments.length, icon: Trophy },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="stat-tile p-3"
                  >
                    <Icon size={16} className="text-emerald-300" />
                    <p className="mt-2 text-2xl font-black tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="stat-tile rounded-3xl p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
                Match day
              </p>
              <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-rose-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                Live court
              </span>
            </div>

            {liveMatches.length ? (
              <div className="mt-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>{liveMatches[0].format}</span>
                    <span>{liveMatches[0].periodOrMinute}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <p className="text-right text-sm font-black sm:text-base">
                      {liveMatches[0].teamA}
                    </p>
                    <p className="rounded-lg bg-emerald-300 px-3 py-1.5 text-lg font-black tabular-nums text-ink-950">
                      {liveMatches[0].scoreA} – {liveMatches[0].scoreB}
                    </p>
                    <p className="text-sm font-black sm:text-base">
                      {liveMatches[0].teamB}
                    </p>
                  </div>
                  <p className="mt-4 text-center text-[11px] text-slate-400">
                    {liveMatches[0].pitchName}
                  </p>
                </div>
                <Link
                  href="/live"
                  className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200"
                >
                  Open live scoreboard <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                <Sparkles size={22} className="mx-auto text-emerald-300" />
                <p className="mt-2 text-sm font-bold">No match is live right now</p>
                <p className="mt-1 text-xs text-slate-400">
                  Check the schedule for the next kickoff.
                </p>
              </div>
            )}

            <div className="mt-5">
              <Link
                href="/book"
                className="flex items-center justify-center gap-2 rounded-xl bg-white/5 p-3 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                <CalendarCheck2 size={16} className="text-emerald-300" />
                Quick booking
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="page-shell py-12 sm:py-16">
        <section>
          <SectionHeading
            eyebrow="Pick your game"
            title="Futsal formats & club pitches"
            description="Normal 5-a-side games on compact courts or the bigger 7-a-side arena. Every published slot is ready to book."
            action={
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {(['all', '5v5', '7v7'] as FormatFilter[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFormat(option)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-black transition ${
                      format === option
                         ? 'bg-ink-950 text-emerald-300'
                         : 'text-slate-500 hover:text-emerald-800'
                    }`}
                  >
                    {option === 'all'
                      ? 'All pitches'
                      : option === '5v5'
                        ? '5-a-side'
                        : '7-a-side'}
                  </button>
                ))}
              </div>
            }
          />

          {error ? (
            <StatePanel
              type="error"
              title="Unable to load pitches"
              message={error}
              action={
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setRetry((value) => value + 1)}
                >
                  Try again
                </button>
              }
            />
          ) : loading ? (
            <StatePanel type="loading" title="Loading club pitches..." />
          ) : pitches.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pitches.map((pitch) => (
                <PitchCard key={pitch._id} pitch={pitch} />
              ))}
            </div>
          ) : (
            <StatePanel type="empty" title="No pitches published yet" />
          )}
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="Next on the court"
            title="Open slots"
            description="Admin-published availability only. Pick a time and reserve it for your team in a few clicks."
            action={
              <Link href="/book" className="btn-secondary">
                Full booking calendar <ArrowRight size={15} />
              </Link>
            }
          />
          {slots.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {slots.map((slot) => (
                <Link key={slot._id} href={`/book?date=${slot.date}`}>
                  <SlotCard slot={slot} />
                </Link>
              ))}
            </div>
          ) : (
            <StatePanel type="empty" title="No open slots in the next few days" />
          )}
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="Live scores"
            title="On court right now"
            description="Scores refresh automatically as the admin updates each match."
            action={
              <Link href="/live" className="btn-secondary">
                All matches <ArrowRight size={15} />
              </Link>
            }
          />
          {liveMatches.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {liveMatches.slice(0, 4).map((match) => (
                <MatchScoreCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <StatePanel
              type="empty"
              title="No live matches at the moment"
              message="Fixtures and upcoming kickoffs are on the live matches page."
            />
          )}
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="Club competitions"
            title="Tournaments"
            description="Upcoming cups, live leagues and completed competitions with fixtures and standings."
            action={
              <Link href="/tournaments" className="btn-secondary">
                View all tournaments <ArrowRight size={15} />
              </Link>
            }
          />
          {tournaments.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {tournaments.slice(0, 3).map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  href={`/tournaments#${tournament.id}`}
                />
              ))}
            </div>
          ) : (
            <StatePanel type="empty" title="No tournaments announced yet" />
          )}
        </section>

        <section className="hero-panel mt-16 overflow-hidden rounded-3xl border border-white/10 p-8 text-white sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-300 text-ink-950">
                <Users size={20} />
              </span>
              <div>
                <h2 className="text-xl font-black sm:text-2xl">
                  Bring your team to the court
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-300">
                  Create a free player account, follow your bookings and jump
                  back into the club schedule whenever you are ready.
                </p>
              </div>
            </div>
            <Link href="/register" className="btn-primary shrink-0">
              Create account
            </Link>
          </div>
        </section>

        <GallerySection />
        <BlogSection />
        <FaqSection />
        <ClientReviewsSection />
        <ContactWhatsAppSection />
      </div>
    </>
  );
}
