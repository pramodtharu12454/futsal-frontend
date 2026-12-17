'use client';

import { CheckCircle2, Plus, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { SectionHeading, StatePanel } from '@/components/ui';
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
  description: string;
};

export default function JoinATeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ teams: Team[] }>('/community/teams')
      .then((res) => setTeams(res.teams || []))
      .catch(() => setTeams([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleJoin(id: string) {
    setError(null);
    try {
      const res = await apiFetch<{ team: Team }>(`/community/teams/${id}/join`, {
        method: 'POST',
      });
      setTeams((prev) => prev.map((t) => (t._id === id ? res.team : t)));
      setJoinedIds((prev) => [...prev, id]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join team');
    }
  }

  return (
    <div className="page-shell py-12">
      <SectionHeading
        eyebrow="Squads"
        title="Join a Team"
        description="Browse local futsal squads looking for players and reserve your spot."
        action={
          <Link href="/create-team" className="btn-primary">
            <Plus size={15} /> Create a Team
          </Link>
        }
      />

      {error && <StatePanel type="error" title="Could not join team" message={error} />}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <StatePanel
          type="empty"
          title="No teams created yet"
          message="Start your own squad on the Create a Team page."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const isFull = team.membersCount >= team.maxMembers;
            const joined = joinedIds.includes(team._id);
            return (
              <div
                key={team._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {team.format} · {team.skillLevel}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Users size={13} />
                      {team.membersCount}/{team.maxMembers}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-black text-slate-900">{team.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Captain: <strong className="text-slate-700">{team.captainName}</strong> · {team.phone}
                  </p>
                  {team.description && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{team.description}</p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isFull || joined}
                  onClick={() => handleJoin(team._id)}
                  className="btn-primary mt-4 w-full justify-center disabled:opacity-50"
                >
                  {joined ? (
                    <>
                      <CheckCircle2 size={15} /> Joined
                    </>
                  ) : isFull ? (
                    'Team Full'
                  ) : (
                    'Join Team'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
