import Link from 'next/link';
import LoreEditor from '@/components/LoreEditor';
import { WORLD, getExistingSlugs, samplePages, kiraPage } from '@/lib/sampleData';

export default function HomePage() {
  const existing = getExistingSlugs(WORLD);

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Welcome to LorePage</h1>
        <p className="max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          A clean, ad-free wiki engine. Pages live at <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">/[world]/[slug]</code>.
          Browse the sample world below, or play with the editor.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {samplePages.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/${p.world}/${p.slug}`}
                className="block rounded-xl border border-slate-200 p-4 hover:border-sky-500 dark:border-slate-800"
              >
                <span className="text-xs uppercase tracking-wide text-slate-500">{p.world}</span>
                <span className="mt-1 block text-lg font-semibold">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold">Try the editor</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Switch between Simple and Markdown. Your content converts in place. Preview is live.
          </p>
        </div>
        <LoreEditor initial={kiraPage} existing={existing} />
      </section>
    </div>
  );
}
