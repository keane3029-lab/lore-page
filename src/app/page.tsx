import Link from 'next/link';
import { WORLD, samplePages } from '@/lib/sampleData';

export default function HomePage() {
  return (
    <div className="space-y-20">
      <section className="max-w-2xl space-y-5">
        <p className="lp-kicker">Wiki engine · {WORLD}</p>
        <h1 className="text-5xl font-semibold leading-[1.1] tracking-tight">
          Lore, kept in one place with nothing in the way.
        </h1>
        <p className="text-lg lp-muted">
          Every page lives at <code className="lp-panel rounded px-1.5 py-0.5 text-[0.9em]">/[world]/[slug]</code>.
          Browse the sample world below, or open the editor and start writing.
        </p>
      </section>

      <section className="space-y-3">
        <p className="lp-kicker">Contents</p>
        <ol className="lp-rule divide-y border-y">
          {samplePages.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/${p.world}/${p.slug}`} className="group flex items-baseline gap-6 py-4">
                <span className="w-8 font-serif text-lg lp-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1 font-serif text-2xl group-hover:underline underline-offset-4">{p.title}</span>
                <span className="lp-kicker text-[0.65rem] lp-muted">{p.world}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-rule max-w-2xl space-y-4 border-t pt-10">
        <p className="lp-kicker">About</p>
        <h2 className="text-3xl font-semibold">A wiki with no ads and no tracking walls.</h2>
        <p className="lp-muted">
          LorePage is a small, ad-free wiki engine for building worlds, characters, and lore without the clutter.
          Anyone can read. Writers sign in to create and edit pages.
        </p>
        <p className="lp-muted">
          Built by Keane. Pages are simple to write in Simple Mode or Markdown, with a live preview as you type.
        </p>
      </section>
    </div>
  );
}
