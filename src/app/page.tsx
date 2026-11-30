import Link from 'next/link';
import LoreEditor from '@/components/LoreEditor';
import { WORLD, getExistingSlugs, samplePages, kiraPage } from '@/lib/sampleData';

export default function HomePage() {
  const existing = getExistingSlugs(WORLD);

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

      <section className="space-y-5">
        <div className="space-y-2">
          <p className="lp-kicker">The editor</p>
          <h2 className="text-3xl font-semibold">Write a page</h2>
          <p className="text-sm lp-muted">
            Switch between Simple and Markdown. Your content converts in place and the preview updates live.
          </p>
        </div>
        <LoreEditor initial={kiraPage} existing={existing} />
      </section>
    </div>
  );
}
