'use client';

import { ArrowRight, CalendarDays, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { SectionHeading, StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { dateKeyLocal, formatMoney, formatTime } from '@/lib/format';
import type { Slot } from '@/lib/types';

type BookingModeProps = {
  eyebrow: string;
  title: string;
  description: string;
  mode: 'full' | 'partial' | 'solo';
  highlights: string[];
};

export function BookingModeView({
  eyebrow,
  title,
  description,
  mode,
  highlights,
}: BookingModeProps) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState('');

  useEffect(() => {
    const key = dateKeyLocal(new Date());
    setToday(key);
    apiFetch<{ slots: Slot[] }>(`/slots?date=${key}`)
      .then((res) => {
        setSlots((res.slots || []).filter((s) => s.status === 'available').slice(0, 6));
      })
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, []);

  const priceMultiplier = mode === 'full' ? 1 : mode === 'partial' ? 0.5 : 0.1;
  const priceLabel =
    mode === 'full'
      ? 'Full ground'
      : mode === 'partial'
        ? 'Per team (50%)'
        : 'Per player';

  return (
    <div className="page-shell py-12">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} />

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="hero-panel flex flex-col justify-between rounded-3xl border border-white/10 p-8 text-white">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-emerald-300">
              <ShieldCheck size={13} />
              {mode === 'full' ? 'Private Pitch' : mode === 'partial' ? 'Split Cost' : 'Drop-In Player'}
            </span>
            <h2 className="mt-4 text-2xl font-black">How {title} works</h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
            <Link href="/book" className="btn-primary">
              <CalendarDays size={16} />
              Open Full Schedule
            </Link>
            <Link
              href="/futsal-community"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
            >
              <Users size={15} />
              Futsal Community
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900">
              Today&apos;s Open Slots {today ? `(${today})` : ''}
            </h3>
            <Link href="/book" className="text-xs font-bold text-emerald-700 hover:underline">
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
              ))
            ) : slots.length === 0 ? (
              <StatePanel
                type="empty"
                title="No open slots left today"
                message="Check tomorrow's schedule on the Book a Pitch page."
              />
            ) : (
              slots.map((slot) => (
                <div
                  key={slot._id || `${slot.date}-${slot.startTime}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {slot.pitch?.name || 'Futsal Pitch'} · {slot.pitch?.format || '5v5'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-black text-emerald-700">
                        {formatMoney(Math.round(slot.price * priceMultiplier))}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400">{priceLabel}</p>
                    </div>
                    <Link
                      href={`/book?date=${slot.date}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Book <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
