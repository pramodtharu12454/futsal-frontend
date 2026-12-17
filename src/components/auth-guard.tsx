'use client';

import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { useAuth } from '@/lib/auth-context';

import { StatePanel } from './ui';

export function AuthGuard({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return <StatePanel type="loading" title="Checking your session..." />;
  }

  if (!user) {
    return (
      <div className="page-shell py-14">
        <StatePanel
          type="empty"
          title="Please sign in to continue"
          message="Use your club account to manage bookings and see your upcoming games."
          action={
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="btn-primary"
            >
              Go to login
            </Link>
          }
        />
      </div>
    );
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="page-shell py-14">
        <StatePanel
          type="empty"
          title="Admin access only"
          message="This dashboard is reserved for club administrators."
          action={
            <Link href="/" className="btn-secondary">
              Back to dashboard
            </Link>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}

export function AdminAccessNotice() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
      <ShieldAlert size={16} />
      Sign in with the admin account to manage schedules and live scores.
    </div>
  );
}
