'use client';

import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Camera,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageSquareQuote,
  Radio,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { cn } from '@/lib/format';

const workspaceNav = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/pitches', label: 'Pitches & formats', icon: ShieldCheck },
  { href: '/admin/slots', label: 'Availability & slots', icon: CalendarRange },
];

const operationsNav = [
  { href: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { href: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
  { href: '/admin/live', label: 'Live scores', icon: Radio },
  { href: '/admin/reviews', label: 'Client reviews', icon: MessageSquareQuote },
  { href: '/admin/blogs', label: 'Blog posts', icon: BookOpen },
  { href: '/admin/gallery', label: 'Gallery photos', icon: Camera },
  { href: '/admin/community', label: 'Community', icon: Users },
  { href: '/admin/users', label: 'Users', icon: ShieldCheck },
];

const allNav = [...workspaceNav, ...operationsNav];

function NavGroup({
  label,
  items,
  pathname,
}: {
  label: string;
  items: typeof workspaceNav;
  pathname: string;
}) {
  return (
    <div>
      <p className="px-3 pb-1 pt-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
        {label}
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold transition',
              active
                ? 'bg-emerald-300 text-ink-950 shadow-sm'
                : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
            )}
          >
            <Icon size={16} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.href === '/admin/live' && (
              <span className="live-dot !h-1.5 !w-1.5" />
            )}
            <ArrowRight
              size={13}
              className={cn(
                'opacity-0 transition group-hover:opacity-60',
                active && 'opacity-70'
              )}
            />
          </Link>
        );
      })}
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = allNav.find(
    (item) =>
      item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
  );

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="page-shell py-8 sm:py-10">
        <div className="surface-card mb-6 flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Link href="/" className="hover:text-emerald-700">
              Club site
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-ink-950">Admin</span>
            {current && current.href !== '/admin' && (
              <>
                <span className="text-slate-300">/</span>
                <span className="text-emerald-800">{current.label}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-800">
              <CheckCircle2 size={12} />
              Control room online
            </span>
            <Link href="/" className="btn-secondary btn-compact">
              View public site
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[246px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav className="surface-card grid grid-cols-2 gap-2 p-2 lg:grid-cols-1">
              <NavGroup label="Workspace" items={workspaceNav} pathname={pathname} />
              <NavGroup label="Operations" items={operationsNav} pathname={pathname} />
            </nav>
            <div className="stat-tile mt-4 hidden rounded-2xl p-4 text-white lg:block">
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">
                <Radio size={13} className="animate-pulse" />
                Live sync
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Score updates broadcast instantly to the public match page.
              </p>
            </div>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  meta?: Array<{ label: string; value: string | number; tone?: 'default' | 'live' }>;
}) {
  return (
    <div className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <span className="accent-rule" />
          <p className="eyebrow">{eyebrow}</p>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-ink-950 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          {description}
        </p>
        {meta && meta.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {meta.map((item) => (
              <span
                key={item.label}
                className={cn(
                  'rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ring-1',
                  item.tone === 'live'
                    ? 'bg-live-50 text-live-700 ring-rose-200'
                    : 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                )}
              >
                {item.value} {item.label}
              </span>
            ))}
          </div>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function AdminNotice({
  type,
  children,
}: {
  type: 'success' | 'error' | 'info';
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold',
        type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : type === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-sky-200 bg-sky-50 text-sky-800'
      )}
    >
      {type === 'success' && <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
      {type === 'error' && <ShieldCheck size={16} className="mt-0.5 shrink-0" />}
      {type === 'info' && <Swords size={16} className="mt-0.5 shrink-0" />}
      <span>{children}</span>
    </div>
  );
}

const metricTones = {
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  sky: 'bg-sky-100 text-sky-800 ring-sky-200',
  amber: 'bg-amber-100 text-amber-800 ring-amber-200',
  rose: 'bg-live-50 text-live-700 ring-rose-200',
  ink: 'bg-ink-950 text-emerald-300 ring-white/10',
};

export function AdminMetricCard({
  label,
  value,
  note,
  icon: Icon,
  href,
  tone = 'emerald',
  progress,
}: {
  label: string;
  value: string | number;
  note?: string;
  icon: LucideIcon;
  href?: string;
  tone?: keyof typeof metricTones;
  progress?: number;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-xl ring-1',
            metricTones[tone]
          )}
        >
          <Icon size={18} />
        </span>
        {href && <ArrowRight size={15} className="text-slate-300" />}
      </div>
      <p className="mt-4 text-2xl font-black tabular-nums tracking-tight text-ink-950">
        {value}
      </p>
      <p className="text-xs font-bold text-slate-700">{label}</p>
      {note && <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{note}</p>}
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </>
  );

  const className = 'surface-card card-hover p-5';

  if (href) {
    return (
      <Link href={href} className={`${className} block`}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}

export function AdminSectionCard({
  title,
  description,
  eyebrow,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn('surface-card overflow-hidden', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {eyebrow && (
            <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-700">
              {eyebrow}
            </p>
          )}
          <h2 className="text-sm font-black uppercase tracking-wider text-ink-950">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className={cn('p-5', bodyClassName)}>{children}</div>
    </section>
  );
}
