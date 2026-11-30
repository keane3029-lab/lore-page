'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

const input =
  'w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]';
const inputStyle = { background: 'var(--paper)', borderColor: 'var(--rule)', color: 'var(--ink)' };

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, configured } = useAuth();
  const [mode, setMode] = useState<'signin' | 'create'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    router.replace('/write');
    return null;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setError('');
    setBusy(true);
    try {
      const result =
        mode === 'create'
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (mode === 'create' && !result.data.session) {
        setError('Check your email to confirm your account, then sign in.');
        return;
      }
      router.replace('/write');
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm space-y-6 py-10">
      <div className="space-y-2">
        <p className="lp-kicker">{mode === 'create' ? 'New account' : 'Welcome back'}</p>
        <h1 className="text-4xl font-semibold tracking-tight">
          {mode === 'create' ? 'Create your account' : 'Sign in'}
        </h1>
        <p className="text-sm lp-muted">The editor is for signed-in writers only. Reading is open to everyone.</p>
      </div>

      {!configured && (
        <p className="lp-panel p-3 text-sm">
          Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY and rebuild.
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block space-y-1 text-sm">
          <span className="lp-muted">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
            style={inputStyle}
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="lp-muted">Password</span>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'create' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
            style={inputStyle}
          />
        </label>

        {error && <p className="text-sm text-red-700 dark:text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy || !configured}
          className="w-full rounded-md px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          style={{ background: 'var(--accent)', color: 'var(--paper)' }}
        >
          {busy ? 'Working…' : mode === 'create' ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMode(mode === 'create' ? 'signin' : 'create');
          setError('');
        }}
        className="lp-link text-sm"
      >
        {mode === 'create' ? 'Already have an account? Sign in' : 'New here? Create an account'}
      </button>
    </div>
  );
}

function friendly(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? '';
  if (/invalid login credentials/i.test(msg)) return 'Email or password is wrong.';
  if (/already registered/i.test(msg)) return 'That email already has an account. Try signing in.';
  if (/password should be at least/i.test(msg)) return 'Use at least 6 characters for the password.';
  if (/invalid email/i.test(msg)) return 'That email does not look right.';
  if (/rate limit|too many/i.test(msg)) return 'Too many tries. Wait a bit and try again.';
  return 'Something went wrong. Try again.';
}
