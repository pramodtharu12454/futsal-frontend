'use client';

import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CalendarRange,
  Camera,
  ClipboardList,
  Gauge,
  MessageSquareQuote,
  Radio,
  ShieldCheck,
  Trophy,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import {
  AdminMetricCard,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { MatchFixtureRow } from '@/components/match-score-card';
import { FormatBadge, StatePanel, StatusBadge } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import {
  dateKeyLocal,
  formatDate,
  formatDateTime,
  formatMoney,
  formatTime,
  relativeLabel,
} from '@/lib/format';
import type { BlogPost, Booking, GalleryPhoto, Match, Pitch, Review, Slot, Tournament } from '@/lib/types';

type OverviewData = {
  pitches: Pitch[];
  slots: Slot[];
  bookings: Booking[];
  matches: Match[];
  tournaments: Tournament[];
  reviews: Review[];
  blogs: BlogPost[];
  photos: GalleryPhoto[];
  teamsCount: number;
  playersCount: number;
};

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(dateKeyLocal(new Date()));
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch<{ pitches: Pitch[] }>('/pitches?includeInactive=true'),
      apiFetch<{ slots: Slot[] }>('/slots/manage'),
      apiFetch<{ bookings: Booking[] }>('/bookings'),
      apiFetch<{ matches: Match[] }>('/matches'),
      apiFetch<{ tournaments: Tournament[] }>('/tournaments'),
      apiFetch<{ reviews: Review[] }>('/reviews/manage').catch(() => ({ reviews: [] })),
      apiFetch<{ blogs: BlogPost[] }>('/blogs').catch(() => ({ blogs: [] })),
      apiFetch<{ photos: GalleryPhoto[] }>('/gallery').catch(() => ({ photos: [] })),
      apiFetch<{ teams: unknown[] }>('/community/teams').catch(() => ({ teams: [] })),
      apiFetch<{ players: unknown[] }>('/community/players').catch(() => ({ players: [] })),
    ])
      .then(([pitches, slots, bookings, matches, tournaments, reviews, blogs, gallery, teams, players]) => {
        if (active) {
          setData({
            pitches: pitches.pitches,
            slots: slots.slots,
            bookings: bookings.bookings,
            matches: matches.matches,
            tournaments: tournaments.tournaments,
            reviews: reviews.reviews,
            blogs: blogs.blogs,
            photos: gallery.photos,
            teamsCount: teams.teams.length,
            playersCount: players.players.length,
          });
        }
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : 'Unable to load overview'
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <StatePanel type="error" title="Admin overview unavailable" message={error} />;
  }
  if (!data) {
    return <StatePanel type="loading" title="Loading admin overview..." />;
  }

  const confirmed = data.bookings.filter(
    (booking) => booking.status === 'confirmed'
  );
  const cancelled = data.bookings.filter(
    (booking) => booking.status === 'cancelled'
  ).length;
  const openSlots = data.slots.filter((slot) => slot.status === 'available');
  const bookedSlots = data.slots.filter((slot) => slot.status === 'booked');
  const blockedSlots = data.slots.filter((slot) => slot.status === 'blocked');
  const liveMatches = data.matches.filter((match) => match.status === 'live');
  const liveTournaments = data.tournaments.filter(
    (tournament) => tournament.status === 'live'
  );

  const todaySlots = data.slots.filter((slot) => slot.date === today);
  const todayBooked = todaySlots.filter((slot) => slot.status === 'booked');
  const occupancy = todaySlots.length
    ? Math.round((todayBooked.length / todaySlots.length) * 100)
    : 0;
  const todayBookings = data.bookings.filter(
    (booking) => booking.date === today && booking.status === 'confirmed'
  );
  const todayRevenue = todayBookings.reduce(
    (sum, booking) => sum + booking.totalAmount,
    0
  );
  const totalRevenue = confirmed.reduce(
    (sum, booking) => sum + booking.totalAmount,
    0
  );

  const upcomingSlots = data.slots
    .filter(
      (slot) =>
        slot.date >= today &&
        (slot.status === 'available' || slot.status === 'booked')
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)
    )
    .slice(0, 5);

  const pitchLoad = data.pitches
    .map((pitch) => {
      const pitchSlots = data.slots.filter((slot) => slot.pitchId === pitch._id);
      const pitchBooked = pitchSlots.filter((slot) => slot.status === 'booked');
      return {
        pitch,
        total: pitchSlots.length,
        booked: pitchBooked.length,
        percent: pitchSlots.length
          ? Math.round((pitchBooked.length / pitchSlots.length) * 100)
          : 0,
      };
    })
    .sort((a, b) => b.percent - a.percent);

  const quickActions = [
    {
      label: 'Publish slots',
      note: 'Open a new date range',
      href: '/admin/slots',
      icon: CalendarRange,
    },
    {
      label: 'Create fixture',
      note: 'Schedule a match',
      href: '/admin/live',
      icon: Radio,
    },
    {
      label: 'New tournament',
      note: 'Set up a competition',
      href: '/admin/tournaments',
      icon: Trophy,
    },
    {
      label: 'Review bookings',
      note: 'Check reservations',
      href: '/admin/bookings',
      icon: ClipboardList,
    },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Club operations"
        title="Operations overview"
        description="A live snapshot of court usage, reservations, competitions and broadcast activity across the club."
        meta={[
          { label: 'pitches', value: data.pitches.length },
          { label: 'open slots', value: openSlots.length },
          { label: 'live now', value: liveMatches.length, tone: 'live' },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard
          label="Bookings today"
          value={todayBookings.length}
          note={`${formatMoney(todayRevenue)} confirmed for today`}
          icon={CalendarCheck2}
          href="/admin/bookings"
        />
        <AdminMetricCard
          label="Court occupancy"
          value={`${occupancy}%`}
          note={`${todayBooked.length} of ${todaySlots.length} published slots booked today`}
          icon={Gauge}
          tone="sky"
          progress={occupancy}
        />
        <AdminMetricCard
          label="Open slots"
          value={openSlots.length}
          note={`${data.slots.length} slots published across all dates`}
          icon={CalendarRange}
          href="/admin/slots"
        />
        <AdminMetricCard
          label="Confirmed value"
          value={formatMoney(totalRevenue)}
          note={`${confirmed.length} confirmed · ${cancelled} cancelled`}
          icon={Wallet}
          href="/admin/bookings"
          tone="amber"
        />
        <AdminMetricCard
          label="Live matches"
          value={liveMatches.length}
          note={`${data.matches.length} fixtures in the broadcast desk`}
          icon={Radio}
          href="/admin/live"
          tone="rose"
        />
        <AdminMetricCard
          label="Tournaments"
          value={data.tournaments.length}
          note={`${liveTournaments.length} running right now`}
          icon={Trophy}
          href="/admin/tournaments"
          tone="ink"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <AdminSectionCard
            eyebrow="Reservations"
            title="Recent bookings"
            description="Newest reservations from every pitch."
            action={
              <Link
                href="/admin/bookings"
                className="btn-secondary btn-compact"
              >
                View all <ArrowRight size={13} />
              </Link>
            }
            bodyClassName="p-0"
          >
            {data.bookings.length ? (
              <div className="divide-y divide-slate-100">
                {data.bookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-emerald-50/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-ink-950">
                          {booking.teamName}
                        </p>
                        <StatusBadge status={booking.status} />
                        <FormatBadge format={booking.pitchFormat} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(booking.date)} · {formatTime(booking.startTime)}–{' '}
                        {formatTime(booking.endTime)} · {booking.pitchName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {booking.user?.name || booking.playerName || booking.contactPhone}{' '}
                        · {formatDateTime(booking.createdAt)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-black text-emerald-800">
                      {formatMoney(booking.totalAmount)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-10 text-center text-xs text-slate-500">
                No bookings yet. New reservations appear here instantly.
              </p>
            )}
          </AdminSectionCard>

          <AdminSectionCard
            eyebrow="Broadcast desk"
            title="Match control"
            description="Live and upcoming fixtures that viewers can follow."
            action={
              <Link href="/admin/live" className="btn-secondary btn-compact">
                Manage scores <ArrowRight size={13} />
              </Link>
            }
          >
            {data.matches.length ? (
              <div>
                {data.matches.slice(0, 5).map((match) => (
                  <MatchFixtureRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-slate-500">
                No fixtures yet. Create one from the live scores page.
              </p>
            )}
          </AdminSectionCard>
        </div>

        <div className="space-y-5">
          <AdminSectionCard
            eyebrow="Utilisation"
            title="Court load"
            description="Booked share of published slots by pitch."
          >
            {pitchLoad.length ? (
              <div className="space-y-4">
                {pitchLoad.map((item) => (
                  <div key={item.pitch._id}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <p className="truncate font-bold text-ink-900">
                        {item.pitch.name}
                      </p>
                      <p className="shrink-0 font-black tabular-nums text-emerald-800">
                        {item.percent}%
                      </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-sky-400"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {item.booked} booked · {item.total} slots
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">
                No pitches to measure.
              </p>
            )}
          </AdminSectionCard>

          <AdminSectionCard
            eyebrow="Schedule"
            title="Next slots"
            description="The next five upcoming court times."
            bodyClassName="p-0"
          >
            {upcomingSlots.length ? (
              <div className="divide-y divide-slate-100">
                {upcomingSlots.map((slot) => (
                  <div
                    key={slot._id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div>
                      <p className="text-xs font-black text-ink-950">
                        {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {relativeLabel(slot.date)} · {slot.pitch.name}
                      </p>
                    </div>
                    <StatusBadge status={slot.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-center text-xs text-slate-500">
                No upcoming slots published.
              </p>
            )}
          </AdminSectionCard>

          <AdminSectionCard
            eyebrow="Shortcuts"
            title="Quick actions"
            description="Jump into the most common admin tasks."
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="card-hover rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:border-emerald-200 hover:bg-emerald-50"
                  >
                    <Icon size={16} className="text-emerald-700" />
                    <p className="mt-2 text-xs font-black text-ink-950">
                      {action.label}
                    </p>
                    <p className="text-[11px] text-slate-500">{action.note}</p>
                  </Link>
                );
              })}
            </div>
          </AdminSectionCard>
        </div>
      </div>

      <AdminSectionCard
        eyebrow="Health check"
        title="Operations snapshot"
        description="Fast counts for the areas that need regular attention."
        className="mt-5"
        bodyClassName="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          {
            label: 'Active pitches',
            value: data.pitches.filter((pitch) => pitch.isActive).length,
            note: `${data.pitches.length} total facilities`,
            icon: ShieldCheck,
          },
          {
            label: 'Blocked slots',
            value: blockedSlots.length,
            note: 'Unavailable for booking',
            icon: Activity,
          },
          {
            label: 'Booked slots',
            value: bookedSlots.length,
            note: `${confirmed.length} confirmed reservations`,
            icon: CalendarRange,
          },
          {
            label: 'Broadcast ready',
            value: 'SSE',
            note: 'Public live page stays in sync',
            icon: Zap,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                <Icon size={16} />
              </span>
              <div>
                <p className="text-lg font-black tabular-nums text-ink-950">
                  {item.value}
                </p>
                <p className="text-xs font-bold text-slate-700">{item.label}</p>
                <p className="text-[11px] text-slate-500">{item.note}</p>
              </div>
            </div>
          );
        })}
      </AdminSectionCard>

      <AdminSectionCard
        title="Content & Community"
        description="Quick status for client reviews, blog posts, gallery photos, and community squads."
        bodyClassName="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          {
            label: 'Client reviews',
            value: data.reviews.length,
            note: `${data.reviews.filter((r) => r.status === 'pending').length} pending approval`,
            href: '/admin/reviews',
            icon: MessageSquareQuote,
          },
          {
            label: 'Blog posts',
            value: data.blogs.length,
            note: 'Published club articles',
            href: '/admin/blogs',
            icon: BookOpen,
          },
          {
            label: 'Gallery photos',
            value: data.photos.length,
            note: 'Uploaded match moments',
            href: '/admin/gallery',
            icon: Camera,
          },
          {
            label: 'Community',
            value: data.teamsCount + data.playersCount,
            note: `${data.teamsCount} teams · ${data.playersCount} players`,
            href: '/admin/community',
            icon: Users,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                <Icon size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-black tabular-nums text-ink-950">
                  {item.value}
                </p>
                <p className="text-xs font-bold text-slate-700">{item.label}</p>
                <p className="text-[11px] text-slate-500">{item.note}</p>
              </div>
              <ArrowRight size={14} className="mt-1 shrink-0 text-slate-400" />
            </Link>
          );
        })}
      </AdminSectionCard>
    </div>
  );
}
