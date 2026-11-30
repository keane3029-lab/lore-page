'use client';

import Link from 'next/link';
import { useAuth } from './AuthProvider';

export function HeaderAuth() {
  const { user, loading, signOut } = useAuth();

  if (loading) return null;

  if (!user) {
    return (
      <Link href="/login" className="lp-kicker hover:opacity-70">
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link href="/write" className="lp-kicker hover:opacity-70">
        Write
      </Link>
      <button onClick={() => signOut()} className="lp-kicker hover:opacity-70">
        Sign out
      </button>
    </div>
  );
}
