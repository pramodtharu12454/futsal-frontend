'use client';

import { ArrowLeft, CheckCircle2, LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';

import { Panel, StatePanel } from '@/components/ui';
import { ApiRequestError, apiFetch } from '@/lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError('Missing reset token. Please request a new password reset.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        skipAuth: true,
        body: { token, password },
      });
      setSuccess(res.message);
      setPassword('');
      setConfirmPassword('');
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Unable to reset password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell flex justify-center py-14">
      <Panel className="w-full max-w-md p-7">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
            <LockKeyhole size={18} />
          </span>
          <div>
            <h1 className="text-xl font-black text-slate-950">Set new password</h1>
            <p className="text-xs text-slate-500">
              Choose a strong password for your account
            </p>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div>
            <label className="field-label" htmlFor="new-password">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="field"
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="confirm-password">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="field"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}

          {success && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                {success}
              </p>
              <Link
                href="/login"
                className="inline-block font-bold text-emerald-700 underline hover:text-emerald-950"
              >
                Go to sign in
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? 'Updating...' : 'Update password'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft size={13} />
            Back to sign in
          </Link>
        </p>
      </Panel>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<StatePanel type="loading" title="Loading..." />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
