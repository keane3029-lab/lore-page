import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-3 py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-slate-600 dark:text-slate-400">This page doesn&apos;t exist yet.</p>
      <Link href="/" className="text-sky-700 underline dark:text-sky-400">Back to LorePage</Link>
    </div>
  );
}
