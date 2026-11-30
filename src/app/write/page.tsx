'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LoreEditor from '@/components/LoreEditor';
import { useAuth } from '@/components/AuthProvider';
import { WORLD, getExistingSlugs, kiraPage } from '@/lib/sampleData';

export default function WritePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return <p className="py-20 text-center text-sm lp-muted">Checking your session…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="lp-kicker">The editor</p>
        <h1 className="text-4xl font-semibold tracking-tight">Write a page</h1>
        <p className="text-sm lp-muted">
          Signed in as {user.email}. Switch between Simple and Markdown. Your content converts in place and the
          preview updates live. <Link href="/" className="lp-link">Back to the archive</Link>
        </p>
      </div>
      <LoreEditor initial={kiraPage} existing={getExistingSlugs(WORLD)} />
    </div>
  );
}
