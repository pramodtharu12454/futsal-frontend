import type { ReactNode } from 'react';

import { AdminShell } from '@/components/admin-shell';
import { AuthGuard } from '@/components/auth-guard';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard requireAdmin>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
