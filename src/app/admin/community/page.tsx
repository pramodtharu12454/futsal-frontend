'use client';

import { Trash2, UserPlus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AdminPageHeader, AdminSectionCard } from '@/components/admin-shell';
import { StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';

type Team = {
  _id: string;
  name: string;
  format: string;
  captainName: string;
  phone: string;
  skillLevel: string;
  membersCount: number;
  maxMembers: number;
};

type PlayerPost = {
  _id: string;
  name: string;
  position: string;
  format: string;
  preferredTime: string;
  phone: string;
};

export default function AdminCommunityPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<PlayerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ teams: Team[] }>('/community/teams'),
      apiFetch<{ players: PlayerPost[] }>('/community/players'),
    ])
      .then(([t, p]) => {
        setTeams(t.teams || []);
        setPlayers(p.players || []);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load community data');
      })
      .finally(() => setLoading(false));
  }, []);

  async function deleteTeam(id: string) {
    try {
      await apiFetch(`/community/teams/${id}`, { method: 'DELETE' });
      setTeams((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete team');
    }
  }

  async function deletePlayer(id: string) {
    try {
      await apiFetch(`/community/players/${id}`, { method: 'DELETE' });
      setPlayers((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete player post');
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Community"
        title="Teams & Players"
        description="Manage registered futsal teams and Find Players listings."
      />

      {error && <StatePanel type="error" title="Community error" message={error} />}

      <AdminSectionCard title={`Registered Teams (${teams.length})`}>
        {loading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ) : teams.length === 0 ? (
          <StatePanel type="empty" title="No teams registered yet" />
        ) : (
          <div className="space-y-3">
            {teams.map((team) => (
              <div
                key={team._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Users size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {team.name} · {team.format} ({team.membersCount}/{team.maxMembers})
                    </p>
                    <p className="text-xs text-slate-500">
                      Captain: {team.captainName} · {team.phone} · {team.skillLevel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTeam(team._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminSectionCard>

      <AdminSectionCard title={`Find Players Listings (${players.length})`}>
        {loading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ) : players.length === 0 ? (
          <StatePanel type="empty" title="No player listings yet" />
        ) : (
          <div className="space-y-3">
            {players.map((p) => (
              <div
                key={p._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <UserPlus size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {p.name} · {p.position} ({p.format})
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.preferredTime} · {p.phone}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deletePlayer(p._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminSectionCard>
    </div>
  );
}
