'use client';

import { ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AdminPageHeader, AdminSectionCard } from '@/components/admin-shell';
import { StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { cn, formatDate } from '@/lib/format';
import type { User } from '@/lib/types';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ users: User[] }>('/auth/users')
      .then((res) => setUsers(res.users || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load users'))
      .finally(() => setLoading(false));
  }, []);

  async function toggleRole(target: User) {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    setBusyId(target.id);
    setError(null);
    try {
      const res = await apiFetch<{ user: User }>(`/auth/users/${target.id}/role`, {
        method: 'PATCH',
        body: { role: nextRole },
      });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user role');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await apiFetch(`/auth/users/${id}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete user');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Accounts"
        title="Registered Users"
        description="View all registered players and admins, manage roles, or remove accounts."
      />

      {error && <StatePanel type="error" title="User management error" message={error} />}

      <AdminSectionCard title={`All Users (${users.length})`}>
        {loading ? (
          <StatePanel type="loading" title="Loading registered users..." />
        ) : users.length === 0 ? (
          <StatePanel type="empty" title="No registered users found" />
        ) : (
          <div className="space-y-3">
            {users.map((u) => {
              const isSelf = currentUser?.id === u.id;
              const isBusy = busyId === u.id;
              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    {u.avatarUrl ? (
                      <img
                        src={u.avatarUrl}
                        alt={u.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                        <UserIcon size={18} />
                      </span>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">{u.name}</p>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase',
                            u.role === 'admin'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          {u.role}
                        </span>
                        {isSelf && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {u.email}
                        {u.phone ? ` · ${u.phone}` : ''}
                        {u.createdAt ? ` · Joined ${formatDate(u.createdAt.slice(0, 10))}` : ''}
                      </p>
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleRole(u)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <ShieldCheck size={14} className="text-emerald-600" />
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => deleteUser(u.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </AdminSectionCard>
    </div>
  );
}
