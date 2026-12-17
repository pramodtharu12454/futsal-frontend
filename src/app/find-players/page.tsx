'use client';

import { Phone, Plus, UserPlus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { SectionHeading, StatePanel } from '@/components/ui';
import { apiFetch } from '@/lib/api';

type PlayerPost = {
  _id: string;
  name: string;
  position: string;
  format: string;
  preferredTime: string;
  phone: string;
  note: string;
};

export default function FindPlayersPage() {
  const [players, setPlayers] = useState<PlayerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [position, setPosition] = useState('Any');
  const [format, setFormat] = useState('5v5');
  const [preferredTime, setPreferredTime] = useState('Evening (6 PM - 9 PM)');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ players: PlayerPost[] }>('/community/players')
      .then((res) => setPlayers(res.players || []))
      .catch(() => setPlayers([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ player: PlayerPost }>('/community/players', {
        method: 'POST',
        body: { name, position, format, preferredTime, phone, note },
      });
      setPlayers((prev) => [res.player, ...prev]);
      setName('');
      setPhone('');
      setNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post player listing');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-shell py-12">
      <SectionHeading
        eyebrow="Player Network"
        title="Find Players"
        description="Looking for a goalkeeper, defender, or extra baller tonight? Browse available players or post your own availability."
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/70" />
            ))
          ) : players.length === 0 ? (
            <StatePanel
              type="empty"
              title="No player posts yet"
              message="Be the first to list your availability on the right."
            />
          ) : (
            players.map((p) => (
              <div
                key={p._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-black text-emerald-800">
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                    <p className="text-sm font-bold text-slate-900">{p.name}</p>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {p.position}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {p.format}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Preferred time: <strong className="text-slate-700">{p.preferredTime}</strong>
                  </p>
                  {p.note && <p className="mt-1 text-xs text-slate-600">{p.note}</p>}
                </div>
                <a
                  href={`tel:${p.phone}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Phone size={13} />
                  {p.phone}
                </a>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
        >
          <h3 className="flex items-center gap-2 text-lg font-black text-slate-900">
            <UserPlus size={18} className="text-emerald-600" />
            Post Your Availability
          </h3>
          <div className="mt-4 space-y-3">
            <div>
              <label className="field-label" htmlFor="fp-name">Your Name</label>
              <input id="fp-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Kiran Rai" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label" htmlFor="fp-pos">Position</label>
                <select id="fp-pos" value={position} onChange={(e) => setPosition(e.target.value)} className="field">
                  <option>Any</option>
                  <option>Goalkeeper</option>
                  <option>Defender</option>
                  <option>Midfielder</option>
                  <option>Forward</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="fp-fmt">Format</label>
                <select id="fp-fmt" value={format} onChange={(e) => setFormat(e.target.value)} className="field">
                  <option value="5v5">5v5</option>
                  <option value="7v7">7v7</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="fp-time">Preferred Time</label>
              <input id="fp-time" value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="fp-phone">Mobile Number</label>
              <input id="fp-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="field" placeholder="98XXXXXXXX" />
            </div>
            <div>
              <label className="field-label" htmlFor="fp-note">Note (optional)</label>
              <input id="fp-note" value={note} onChange={(e) => setNote(e.target.value)} className="field" placeholder="Available weekdays after 6 PM" />
            </div>
            {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              <Plus size={15} />
              {submitting ? 'Posting...' : 'Post Availability'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
