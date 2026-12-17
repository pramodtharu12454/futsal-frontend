import type { ReactNode } from 'react';

import { cn } from '@/lib/format';
import type { Format } from '@/lib/types';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-2 flex items-center gap-2">
            <span className="accent-rule" />
            <p className="eyebrow">{eyebrow}</p>
          </div>
        )}
        <h2 className="text-2xl font-black tracking-tight text-ink-950 sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function FormatBadge({ format }: { format: Format }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ring-1',
        format === '5v5'
          ? 'bg-emerald-100 text-emerald-800 ring-emerald-200'
          : 'bg-sky-100 text-sky-800 ring-sky-200'
      )}
    >
      {format === '5v5' ? '5-a-side' : '7-a-side'}
    </span>
  );
}

export function StatusBadge({
  status,
}: {
  status:
    | 'available'
    | 'booked'
    | 'blocked'
    | 'pending'
    | 'confirmed'
    | 'cancelled'
    | 'live'
    | 'upcoming'
    | 'completed'
    | 'scheduled'
    | 'finished';
}) {
  const styles: Record<string, string> = {
    available: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    pending: 'bg-amber-100 text-amber-800 ring-amber-200',
    confirmed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    live: 'bg-live-50 text-live-700 ring-rose-200',
    upcoming: 'bg-amber-100 text-amber-800 ring-amber-200',
    scheduled: 'bg-sky-100 text-sky-800 ring-sky-200',
    booked: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
    blocked: 'bg-slate-200/70 text-slate-700 ring-slate-300',
    cancelled: 'bg-slate-200/70 text-slate-600 ring-slate-300',
    completed: 'bg-sky-100 text-sky-800 ring-sky-200',
    finished: 'bg-slate-200/70 text-slate-700 ring-slate-300',
  };

  const dot =
    status === 'live'
      ? 'live-dot'
      : status === 'available' || status === 'confirmed'
        ? 'bg-emerald-500'
        : 'bg-current opacity-60';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ring-1',
        styles[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dot)} />
      {status}
    </span>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('surface-card p-5', className)}>{children}</div>
  );
}

export function StatePanel({
  type,
  title,
  message,
  action,
}: {
  type: 'loading' | 'error' | 'empty';
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <Panel className="flex flex-col items-center justify-center py-12 text-center">
      {type === 'loading' ? (
        <div className="relative mb-4 flex h-12 w-12 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
          <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-500 border-r-emerald-400" />
        </div>
      ) : (
        <span
          className={cn(
            'mb-3 h-9 w-9 rounded-full border-4',
            type === 'error'
              ? 'border-rose-200 bg-rose-50'
              : 'border-slate-200 bg-slate-50'
          )}
        />
      )}
      <p className="text-sm font-bold text-ink-900">{title}</p>
      {message && (
        <p className="mt-1 max-w-md text-xs text-slate-500">{message}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </Panel>
  );
}
