'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase';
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
    const auth = getFirebaseAuth();
    if (!auth) return;
    setError('');
    setBusy(true);
    try {
      if (mode === 'create') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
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
          Firebase is not configured yet. Set the NEXT_PUBLIC_FIREBASE_* variables and rebuild.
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
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is wrong.';
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try signing in.';
    case 'auth/weak-password':
      return 'Use at least 6 characters for the password.';
    case 'auth/invalid-email':
      return 'That email does not look right.';
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a bit and try again.';
    default:
      return 'Something went wrong. Try again.';
  }
}
