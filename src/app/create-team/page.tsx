'use client';

import { ArrowLeft, CheckCircle2, Shield } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Panel, SectionHeading } from '@/components/ui';
import { apiFetch } from '@/lib/api';

export default function CreateTeamPage() {
  const [name, setName] = useState('');
  const [format, setFormat] = useState<'5v5' | '7v7'>('5v5');
  const [captainName, setCaptainName] = useState('');
  const [phone, setPhone] = useState('');
  const [skillLevel, setSkillLevel] = useState<'Casual' | 'Intermediate' | 'Competitive'>('Intermediate');
  const [maxMembers, setMaxMembers] = useState(8);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(false);
    setSubmitting(true);
    try {
      await apiFetch('/community/teams', {
        method: 'POST',
        body: {
          name: name.trim(),
          format,
          captainName: captainName.trim(),
          phone: phone.trim(),
          skillLevel,
          maxMembers: Number(maxMembers),
          description: description.trim(),
        },
      });
      setCreated(true);
      setName('');
      setCaptainName('');
      setPhone('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create team');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-shell py-12">
      <SectionHeading
        eyebrow="New Squad"
        title="Create a Team"
        description="Register your futsal squad so local players can discover and join you."
      />

      <Panel className="mx-auto max-w-xl p-7">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="ct-name">Team Name</label>
              <input id="ct-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Kathmandu United" />
            </div>
            <div>
              <label className="field-label" htmlFor="ct-fmt">Format</label>
              <select id="ct-fmt" value={format} onChange={(e) => setFormat(e.target.value as '5v5' | '7v7')} className="field">
                <option value="5v5">5v5</option>
                <option value="7v7">7v7</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="ct-cap">Captain Name</label>
              <input id="ct-cap" required value={captainName} onChange={(e) => setCaptainName(e.target.value)} className="field" placeholder="Your name" />
            </div>
            <div>
              <label className="field-label" htmlFor="ct-phone">Contact Phone</label>
              <input id="ct-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="field" placeholder="98XXXXXXXX" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="ct-skill">Skill Level</label>
              <select id="ct-skill" value={skillLevel} onChange={(e) => setSkillLevel(e.target.value as 'Casual' | 'Intermediate' | 'Competitive')} className="field">
                <option value="Casual">Casual</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Competitive">Competitive</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="ct-max">Max Squad Size</label>
              <input id="ct-max" type="number" min={2} max={20} value={maxMembers} onChange={(e) => setMaxMembers(Number(e.target.value))} className="field" />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="ct-desc">Team Bio / Play Schedule</label>
            <textarea id="ct-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="field" placeholder="We play Tuesday & Friday evenings..." />
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">{error}</p>}
          {created && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                Team created!
              </span>
              <Link href="/join-a-team" className="underline">View in Join a Team</Link>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
            <Shield size={15} />
            {submitting ? 'Creating...' : 'Create Team'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          <Link href="/join-a-team" className="inline-flex items-center gap-1 font-bold text-emerald-700">
            <ArrowLeft size={13} /> Back to Join a Team
          </Link>
        </p>
      </Panel>
    </div>
  );
}
