'use client';

import { Check, Clock3 } from 'lucide-react';

import { cn, formatMoney, formatTime, relativeLabel } from '@/lib/format';
import type { Slot } from '@/lib/types';

import { FormatBadge } from './ui';

export function SlotCard({
  slot,
  selected = false,
  onSelect,
}: {
  slot: Slot;
  selected?: boolean;
  onSelect?: (slot: Slot) => void;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-black text-ink-950">{slot.pitch.name}</p>
          <p className="text-xs text-slate-500">
            {relativeLabel(slot.date)} · {formatTime(slot.startTime)} –{' '}
            {formatTime(slot.endTime)}
          </p>
        </div>
        <FormatBadge format={slot.pitch.format} />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Clock3 size={14} className="text-emerald-700" />
          {formatMoney(slot.price)}
        </span>
        {onSelect ? (
          <span
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full border-2 transition',
              selected
                ? 'border-emerald-500 bg-emerald-400 text-ink-950'
                : 'border-slate-300 text-transparent'
            )}
          >
            <Check size={15} strokeWidth={3} />
          </span>
        ) : (
          <span className="text-xs font-black text-emerald-800">Book &rarr;</span>
        )}
      </div>
    </>
  );

  if (!onSelect) {
    return (
      <div className="surface-card card-hover p-4">{content}</div>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(slot)}
      className={cn(
        'card-hover w-full rounded-2xl border-2 bg-white p-4 text-left',
        selected
          ? 'border-emerald-500 bg-emerald-50 shadow-[0_12px_30px_-24px_rgba(79,138,23,0.8)]'
          : 'border-slate-200 hover:border-emerald-300'
      )}
    >
      {content}
    </button>
  );
}
