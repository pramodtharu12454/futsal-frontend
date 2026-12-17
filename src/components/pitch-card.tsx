import { ArrowUpRight, Clock3, MapPin, Users } from 'lucide-react';
import Link from 'next/link';

import { formatMoney } from '@/lib/format';
import type { Pitch } from '@/lib/types';

import { FormatBadge, Panel } from './ui';

export function PitchCard({ pitch }: { pitch: Pitch }) {
  return (
    <Panel className="card-hover flex h-full flex-col p-0">
      <div className="h-1.5 rounded-t-2xl bg-gradient-to-r from-emerald-500 via-emerald-300 to-sky-400" />
      <div className="relative flex flex-1 flex-col overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border-[14px] border-emerald-50 opacity-80" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <FormatBadge format={pitch.format} />
            <h3 className="mt-3 text-lg font-black leading-tight text-ink-950">
              {pitch.name}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-lg font-black text-emerald-800">
              {formatMoney(pitch.pricePerSlot)}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              per slot
            </p>
          </div>
        </div>

        <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
          {pitch.description || 'A well-maintained club pitch ready for your team.'}
        </p>

        <div className="relative mt-4 grid gap-2 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            <Users size={14} className="text-emerald-700" />
            {pitch.turfType || 'Artificial turf'}
          </span>
          <span className="flex items-center gap-2">
            <Clock3 size={14} className="text-emerald-700" />
            {pitch.lightingNotes || 'Daylight and evening sessions'}
          </span>
          <span className="flex items-start gap-2">
            <MapPin size={14} className="mt-0.5 shrink-0 text-emerald-700" />
            {pitch.rules || 'Club rules apply'}
          </span>
        </div>

        <Link
          href={`/book?format=${pitch.format}&pitch=${pitch._id}`}
          className="btn-secondary relative mt-5 w-full justify-between"
        >
          Check availability
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </Panel>
  );
}
