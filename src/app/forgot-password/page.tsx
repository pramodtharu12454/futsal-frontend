'use client';

import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Panel } from '@/components/ui';
import { ApiRequestError, apiFetch } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    setResetToken(null);

    try {
      const res = await apiFetch<{ message: string; resetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          skipAuth: true,
          body: { email },
        }
      );
      setMessage(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : 'Unable to process request. Please try again.'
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
            <KeyRound size={18} />
          </span>
          <div>
            <h1 className="text-xl font-black text-slate-950">Forgot password</h1>
            <p className="text-xs text-slate-500">
              Enter your email to reset your password
            </p>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div>
            <label className="field-label" htmlFor="forgot-email">
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              className="field"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}

          {message && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                {message}
              </p>
              {resetToken && (
                <Link
                  href={`/reset-password?token=${encodeURIComponent(resetToken)}`}
                  className="inline-block font-bold text-emerald-700 underline hover:text-emerald-950"
                >
                  Click here to set a new password
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? 'Sending...' : 'Reset password'}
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
