'use client';

import {
  BookOpen,
  CalendarDays,
  Camera,
  ChevronDown,
  CircleDot,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Radio,
  ShieldCheck,
  Ticket,
  Trophy,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/format';
import { useAuth } from '@/lib/auth-context';

const navItems = [
  { href: '/', label: 'Home', icon: LayoutDashboard },
  { href: '/book', label: 'Book', icon: CalendarDays },
  { href: '/live', label: 'Live', icon: Radio },
  { href: '/tournaments', label: 'Tournaments', icon: Trophy },
  { href: '/futsal-community', label: 'Community', icon: Users },
  { href: '/#gallery', label: 'Gallery', icon: Camera },
  { href: '/#blog', label: 'Blog', icon: BookOpen },
  { href: '/#contact', label: 'Contact', icon: Mail },
  { href: '/my-bookings', label: 'Bookings', icon: Ticket },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/95 text-white shadow-[0_10px_30px_-24px_rgba(6,19,29,0.9)] backdrop-blur-xl">
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-300 text-ink-950 shadow-[0_0_0_6px_rgba(158,219,60,0.09)]">
            <CircleDot size={20} strokeWidth={2.5} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-black tracking-[0.16em]">
              SAJILO FUTSAL
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.3em] text-emerald-300">
              CLUB
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition',
                  active
                    ? 'bg-emerald-300 text-ink-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon size={15} />
                {item.label}
                {item.href === '/live' && (
                  <span className="live-dot ml-0.5 !h-1.5 !w-1.5" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {loading ? (
            <span className="h-8 w-28 animate-pulse rounded-lg bg-white/10" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1.5 pr-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-300 text-ink-950">
                    <UserIcon size={15} />
                  </span>
                )}
                <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
                <ChevronDown size={14} className={cn('transition-transform', profileOpen && 'rotate-180')} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-black text-slate-900">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <UserIcon size={14} className="text-emerald-600" />
                    My Profile
                  </Link>
                  <Link
                    href="/my-bookings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Ticket size={14} className="text-emerald-600" />
                    My Bookings
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                    >
                      <ShieldCheck size={14} />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              className="relative"
              onMouseEnter={() => setProfileOpen(true)}
              onMouseLeave={() => setProfileOpen(false)}
            >
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-label="Login or Sign up"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-300 text-ink-950 transition hover:bg-emerald-200"
              >
                <UserIcon size={17} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 pt-2">
                  <div className="w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl">
                    <Link
                      href="/login"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setProfileOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      Sign up (Create Account)
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="mobile-primary-navigation"
          className="rounded-lg border border-white/15 p-2 transition hover:bg-white/10 lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-primary-navigation" className="border-t border-white/10 bg-ink-950 px-4 py-4 lg:hidden">
          <nav aria-label="Main navigation" className="grid gap-1 sm:grid-cols-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition hover:bg-white/10',
                    isActive(item.href)
                      ? 'bg-emerald-300 text-ink-950'
                      : 'text-slate-300'
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
            {user && (
              <Link
                href="/profile"
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-white/10"
              >
                <UserIcon size={16} />
                My Profile
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-emerald-300"
              >
                <ShieldCheck size={16} />
                Admin Dashboard
              </Link>
            )}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            {user ? (
              <>
                <span className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-white/15 px-3 py-2 text-xs font-bold text-slate-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn-secondary btn-ghost"
                >
                  Login
                </Link>
                <Link href="/register" className="btn-primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
