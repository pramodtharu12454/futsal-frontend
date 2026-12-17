'use client';

import {
  CalendarDays,
  Plus,
  Radio,
  Save,
  Trophy,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

import {
  AdminMetricCard,
  AdminNotice,
  AdminPageHeader,
  AdminSectionCard,
} from '@/components/admin-shell';
import { FormatBadge, Panel, StatePanel, StatusBadge } from '@/components/ui';
import { ApiRequestError, apiFetch, apiPatch, apiPost } from '@/lib/api';
import { dateKeyLocal, formatDate, nextDateKeys } from '@/lib/format';
import type { Format, Tournament } from '@/lib/types';

type StandingDraft = Tournament['standings'][number];

const emptyTournament = {
  title: '',
  format: '5v5' as Format,
  startDate: nextDateKeys(1)[0],
  endDate: nextDateKeys(8)[0],
  status: 'upcoming' as Tournament['status'],
  venue: '',
  description: '',
  teams: '',
};

const emptyFixture = {
  title: 'Group match',
  teamA: '',
  teamB: '',
  pitchName: '',
  scheduledDate: dateKeyLocal(new Date()),
  scheduledTime: '18:00',
};

export default function AdminTournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [form, setForm] = useState(emptyTournament);
  const [newTeams, setNewTeams] = useState<Record<string, string>>({});
  const [fixtureForms, setFixtureForms] = useState<Record<string, typeof emptyFixture>>({});
  const [standings, setStandings] = useState<Record<string, StandingDraft[]>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiFetch<{ tournaments: Tournament[] }>('/tournaments');
      setTournaments(result.tournaments);
      setStandings(
        Object.fromEntries(
          result.tournaments.map((tournament) => [
            tournament.id,
            tournament.standings.map((row) => ({ ...row })),
          ])
        )
      );
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load tournaments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createTournament = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await apiPost<{ tournament: Tournament }>('/tournaments', {
        ...form,
        teams: form.teams
          .split(',')
          .map((team) => team.trim())
          .filter(Boolean),
      });
      setNotice(`${result.tournament.title} created.`);
      setForm(emptyTournament);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Unable to create tournament'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (tournament: Tournament, status: Tournament['status']) => {
    setError(null);
    setNotice(null);
    try {
      await apiPatch(`/tournaments/${tournament.id}`, { status });
      setNotice(`${tournament.title} is now ${status}.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update tournament');
    }
  };

  const addTeam = async (tournament: Tournament) => {
    const team = (newTeams[tournament.id] || '').trim();
    if (!team) return;
    if (tournament.teams.includes(team)) {
      setError('That team is already in this tournament.');
      return;
    }

    setError(null);
    setNotice(null);
    try {
      await apiPatch(`/tournaments/${tournament.id}`, {
        teams: [...tournament.teams, team],
        standings: [
          ...tournament.standings,
          {
            team,
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            points: 0,
          },
        ],
      });
      setNewTeams((current) => ({ ...current, [tournament.id]: '' }));
      setNotice(`${team} added to ${tournament.title}.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to add team');
    }
  };

  const saveStandings = async (tournament: Tournament) => {
    setError(null);
    setNotice(null);
    try {
      await apiPatch(`/tournaments/${tournament.id}`, {
        standings: standings[tournament.id] || tournament.standings,
      });
      setNotice(`${tournament.title} standings updated.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update standings');
    }
  };

  const createFixture = async (
    event: FormEvent<HTMLFormElement>,
    tournament: Tournament
  ) => {
    event.preventDefault();
    const fixture = fixtureForms[tournament.id] || emptyFixture;
    setError(null);
    setNotice(null);

    try {
      await apiPost('/matches', {
        ...fixture,
        tournamentId: tournament.id,
        format: tournament.format,
        pitchName: fixture.pitchName || tournament.venue || 'Club court',
        title: fixture.title || `${tournament.title} Fixture`,
        status: 'scheduled',
      });
      setFixtureForms((current) => ({ ...current, [tournament.id]: emptyFixture }));
      setNotice(`Fixture added to ${tournament.title}.`);
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : 'Unable to create fixture'
      );
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Competitions"
        title="Tournament controls"
        description="Create tournaments, add teams, publish standings and build fixtures for every club competition."
        meta={[
          { label: 'competitions', value: tournaments.length },
          {
            label: 'live',
            value: tournaments.filter((item) => item.status === 'live').length,
            tone: 'live',
          },
          {
            label: 'teams',
            value: tournaments.reduce((sum, item) => sum + item.teamsCount, 0),
          },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          label="Tournaments"
          value={tournaments.length}
          note="All published competitions"
          icon={Trophy}
        />
        <AdminMetricCard
          label="Live now"
          value={tournaments.filter((item) => item.status === 'live').length}
          note="Competitions in progress"
          icon={Radio}
          tone="rose"
        />
        <AdminMetricCard
          label="Upcoming"
          value={tournaments.filter((item) => item.status === 'upcoming').length}
          note="Scheduled to start soon"
          icon={CalendarDays}
          tone="sky"
        />
        <AdminMetricCard
          label="Teams enrolled"
          value={tournaments.reduce((sum, item) => sum + item.teamsCount, 0)}
          note="Across every tournament"
          icon={Users}
          tone="amber"
        />
      </div>

      {notice && <AdminNotice type="success">{notice}</AdminNotice>}
      {error && <AdminNotice type="error">{error}</AdminNotice>}

      <AdminSectionCard
        eyebrow="Competition setup"
        title="Create a tournament"
        description="Set the format, dates, venue and starting team list."
        className="my-5"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-black text-ink-950">
          <Trophy size={17} className="text-emerald-700" />
          New competition details
        </div>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={createTournament}
        >
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="tournamentTitle">
              Title
            </label>
            <input
              id="tournamentTitle"
              required
              minLength={2}
              className="field"
              placeholder="e.g. Kathmandu Futsal Cup"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentFormat">
              Format
            </label>
            <select
              id="tournamentFormat"
              className="field"
              value={form.format}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  format: event.target.value as Format,
                }))
              }
            >
              <option value="5v5">5-a-side</option>
              <option value="7v7">7-a-side</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentStatus">
              Status
            </label>
            <select
              id="tournamentStatus"
              className="field"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as Tournament['status'],
                }))
              }
            >
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentStart">
              Start date
            </label>
            <input
              id="tournamentStart"
              type="date"
              required
              className="field"
              value={form.startDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, startDate: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentEnd">
              End date
            </label>
            <input
              id="tournamentEnd"
              type="date"
              required
              className="field"
              value={form.endDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, endDate: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentVenue">
              Venue
            </label>
            <input
              id="tournamentVenue"
              className="field"
              placeholder="Main court"
              value={form.venue}
              onChange={(event) =>
                setForm((current) => ({ ...current, venue: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor="tournamentTeams">
              Teams (comma separated)
            </label>
            <input
              id="tournamentTeams"
              className="field"
              placeholder="Team A, Team B"
              value={form.teams}
              onChange={(event) =>
                setForm((current) => ({ ...current, teams: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="field-label" htmlFor="tournamentDescription">
              Description
            </label>
            <textarea
              id="tournamentDescription"
              rows={2}
              className="field resize-none"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto"
            >
              <Plus size={15} />
              {submitting ? 'Creating...' : 'Create tournament'}
            </button>
          </div>
        </form>
      </AdminSectionCard>

      {loading ? (
        <StatePanel type="loading" title="Loading tournaments..." />
      ) : tournaments.length ? (
        <div className="space-y-7">
          {tournaments.map((tournament) => {
            const fixture = fixtureForms[tournament.id] || emptyFixture;
            const rows = standings[tournament.id] || tournament.standings;

            return (
              <Panel key={tournament.id} className="p-0">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-slate-950">
                        {tournament.title}
                      </h3>
                      <StatusBadge status={tournament.status} />
                      <FormatBadge format={tournament.format} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(tournament.startDate)} –{' '}
                      {formatDate(tournament.endDate)} · {tournament.teamsCount} teams
                      · {tournament.venue || 'Venue TBA'}
                    </p>
                  </div>
                  <select
                    className="field field-medium"
                    value={tournament.status}
                    onChange={(event) =>
                      updateStatus(
                        tournament,
                        event.target.value as Tournament['status']
                      )
                    }
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="grid gap-6 p-5 xl:grid-cols-2">
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                      Teams
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {tournament.teams.map((team) => (
                        <span
                          key={team}
                          className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                        >
                          {team}
                        </span>
                      ))}
                      {!tournament.teams.length && (
                        <span className="text-xs text-slate-400">No teams yet.</span>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        className="field"
                        placeholder="New team name"
                        value={newTeams[tournament.id] || ''}
                        onChange={(event) =>
                          setNewTeams((current) => ({
                            ...current,
                            [tournament.id]: event.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => addTeam(tournament)}
                        className="btn-secondary btn-compact shrink-0"
                      >
                        <Plus size={14} />
                        Add
                      </button>
                    </div>

                    <h4 className="mt-6 text-[11px] font-black uppercase tracking-wider text-slate-700">
                      Standings
                    </h4>
                    {rows.length ? (
                      <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full min-w-[520px] text-xs">
                          <thead className="bg-slate-50 text-[9px] font-black uppercase text-slate-500">
                            <tr>
                              <th className="px-2 py-2 text-left">Team</th>
                              <th className="px-1 py-2">P</th>
                              <th className="px-1 py-2">W</th>
                              <th className="px-1 py-2">D</th>
                              <th className="px-1 py-2">L</th>
                              <th className="px-1 py-2">GF</th>
                              <th className="px-1 py-2">GA</th>
                              <th className="px-1 py-2">Pts</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {rows.map((row, index) => (
                              <tr key={row.team}>
                                <td className="px-2 py-1.5 font-bold text-slate-800">
                                  {row.team}
                                </td>
                                {(
                                  [
                                    'played',
                                    'won',
                                    'drawn',
                                    'lost',
                                    'goalsFor',
                                    'goalsAgainst',
                                    'points',
                                  ] as const
                                ).map((key) => (
                                  <td key={key} className="px-1 py-1.5">
                                    <input
                                      type="number"
                                      min={0}
                                      className="field field-center"
                                      value={row[key]}
                                      onChange={(event) =>
                                        setStandings((current) => ({
                                          ...current,
                                          [tournament.id]: (current[tournament.id] || rows).map(
                                            (item, itemIndex) =>
                                              itemIndex === index
                                                ? {
                                                    ...item,
                                                    [key]: Number(event.target.value),
                                                  }
                                                : item
                                          ),
                                        }))
                                      }
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        Add teams to create standings rows.
                      </p>
                    )}
                    {rows.length > 0 && (
                      <button
                        type="button"
                        onClick={() => saveStandings(tournament)}
                        className="btn-secondary btn-compact mt-3"
                      >
                        <Save size={13} />
                        Save standings
                      </button>
                    )}
                  </div>

                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                      Fixtures & bracket
                    </h4>
                    {tournament.fixtures.length ? (
                      <div className="mt-2 space-y-1">
                        {tournament.fixtures.map((match) => (
                          <div
                            key={match.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                          >
                            <span className="font-bold text-slate-800">
                              {match.teamA} vs {match.teamB}
                            </span>
                            <span className="text-slate-500">
                              {formatDate(match.scheduledDate)}{' '}
                              {match.scheduledTime}
                            </span>
                            <StatusBadge status={match.status} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        No fixtures added yet.
                      </p>
                    )}

                    <form
                      className="mt-4 grid gap-2 rounded-xl border border-dashed border-slate-300 p-3"
                      onSubmit={(event) => createFixture(event, tournament)}
                    >
                      <p className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                        Add a fixture
                      </p>
                      <input
                        className="field"
                        placeholder="Match title"
                        value={fixture.title}
                        onChange={(event) =>
                          setFixtureForms((current) => ({
                            ...current,
                            [tournament.id]: {
                              ...fixture,
                              title: event.target.value,
                            },
                          }))
                        }
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          className="field"
                          required
                          value={fixture.teamA}
                          onChange={(event) =>
                            setFixtureForms((current) => ({
                              ...current,
                              [tournament.id]: {
                                ...fixture,
                                teamA: event.target.value,
                              },
                            }))
                          }
                        >
                          <option value="">Team A</option>
                          {tournament.teams.map((team) => (
                            <option key={team} value={team}>
                              {team}
                            </option>
                          ))}
                        </select>
                        <select
                          className="field"
                          required
                          value={fixture.teamB}
                          onChange={(event) =>
                            setFixtureForms((current) => ({
                              ...current,
                              [tournament.id]: {
                                ...fixture,
                                teamB: event.target.value,
                              },
                            }))
                          }
                        >
                          <option value="">Team B</option>
                          {tournament.teams.map((team) => (
                            <option key={team} value={team}>
                              {team}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="date"
                          className="field"
                          value={fixture.scheduledDate}
                          onChange={(event) =>
                            setFixtureForms((current) => ({
                              ...current,
                              [tournament.id]: {
                                ...fixture,
                                scheduledDate: event.target.value,
                              },
                            }))
                          }
                        />
                        <input
                          type="time"
                          className="field"
                          value={fixture.scheduledTime}
                          onChange={(event) =>
                            setFixtureForms((current) => ({
                              ...current,
                              [tournament.id]: {
                                ...fixture,
                                scheduledTime: event.target.value,
                              },
                            }))
                          }
                        />
                        <input
                          className="field"
                          placeholder="Pitch"
                          value={fixture.pitchName}
                          onChange={(event) =>
                            setFixtureForms((current) => ({
                              ...current,
                              [tournament.id]: {
                                ...fixture,
                                pitchName: event.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                      <button type="submit" className="btn-secondary btn-compact">
                        <Plus size={14} />
                        Add fixture
                      </button>
                    </form>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      ) : (
        <StatePanel type="empty" title="No tournaments yet" />
      )}
    </div>
  );
}
