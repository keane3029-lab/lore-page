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

  async function signInWithGoogle() {
    const supabase = getSupabase();
    if (!supabase) return;
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/write` },
    });
    if (error) setError(friendly(error));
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

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={!configured}
        className="lp-rule flex w-full items-center justify-center gap-3 rounded-md border px-4 py-2.5 text-sm font-semibold hover:opacity-80 disabled:opacity-50"
        style={{ background: 'var(--paper)', color: 'var(--ink)' }}
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs lp-muted">
        <span className="lp-rule h-px flex-1 border-t" />
        or
        <span className="lp-rule h-px flex-1 border-t" />
      </div>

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
