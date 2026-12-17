'use client';

import { Camera, CheckCircle2, Save, User as UserIcon } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

import { AuthGuard } from '@/components/auth-guard';
import { Panel, SectionHeading } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

function ProfileForm() {
  const { user, refresh } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('Any');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setPosition(user.position || 'Any');
    setLocation(user.location || '');
    setBio(user.bio || '');
    setAvatarUrl(user.avatarUrl || '');
  }, [user]);

  function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile photo must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      await apiFetch('/auth/me', {
        method: 'PATCH',
        body: {
          name: name.trim(),
          phone: phone.trim(),
          position,
          location: location.trim(),
          bio: bio.trim(),
          avatarUrl: avatarUrl.trim(),
        },
      });
      await refresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-shell py-12">
      <SectionHeading
        eyebrow="Player Account"
        title="My Profile"
        description="Manage your player details, preferred position, and profile photo."
      />

      <Panel className="mx-auto max-w-2xl p-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center gap-4 border-b border-slate-100 pb-6 sm:flex-row">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-emerald-200 bg-emerald-50">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name || 'Profile'} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-emerald-700">
                  <UserIcon size={32} />
                </div>
              )}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-black text-slate-900">{user?.email}</p>
              <p className="text-xs text-slate-500">Upload a profile photo (max 2 MB)</p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50">
                <Camera size={14} />
                Choose Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="prof-name">Full Name</label>
              <input id="prof-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="prof-phone">Mobile Number</label>
              <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field" placeholder="98XXXXXXXX" />
            </div>
            <div>
              <label className="field-label" htmlFor="prof-pos">Preferred Position</label>
              <select id="prof-pos" value={position} onChange={(e) => setPosition(e.target.value)} className="field">
                <option>Any</option>
                <option>Goalkeeper</option>
                <option>Defender</option>
                <option>Midfielder</option>
                <option>Forward</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="prof-loc">City / Area</label>
              <input id="prof-loc" value={location} onChange={(e) => setLocation(e.target.value)} className="field" placeholder="e.g. Kathmandu" />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="prof-bio">Player Bio</label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="field"
              placeholder="Tell teams about your play style and availability..."
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}
          {saved && (
            <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 size={15} />
              Profile updated successfully!
            </p>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </Panel>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileForm />
    </AuthGuard>
  );
}
