import Link from 'next/link';
import {
  parseLore,
  isHttpUrl,
  type Block,
  type Inline,
  type LoreGalleryItem,
  type LoreInfobox,
} from '@/lib/loreParser';

type Ctx = { world: string; existing: Set<string> };

type Props = {
  world: string;
  title: string;
  markdown: string;
  infobox: LoreInfobox;
  gallery: LoreGalleryItem[];
  existing: string[];
};

export function LoreArticle({ world, title, markdown, infobox, gallery, existing }: Props) {
  const ctx: Ctx = { world, existing: new Set(existing) };
  const blocks = parseLore(markdown);

  return (
    <article className="mx-auto w-full max-w-3xl text-[15px] leading-7">
      <h1 className="mb-4 border-b border-slate-200 pb-2 text-3xl font-bold tracking-tight dark:border-slate-800">
        {title || 'Untitled'}
      </h1>

      <Infobox title={title} data={infobox} />

      <div className="space-y-4">
        {blocks.map((block, i) => (
          <BlockView key={i} block={block} ctx={ctx} />
        ))}
      </div>

      {gallery.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 border-b border-slate-200 pb-1 text-xl font-semibold dark:border-slate-800">
            Gallery
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery
              .filter((g) => isHttpUrl(g.url))
              .map((g, i) => (
                <figure
                  key={i}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt={g.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  {g.caption && (
                    <figcaption className="px-3 py-2 text-sm text-slate-600 dark:text-slate-400">{g.caption}</figcaption>
                  )}
                </figure>
              ))}
          </div>
        </section>
      )}
    </article>
  );
}

function Infobox({ title, data }: { title: string; data: LoreInfobox }) {
  const image = data.image && isHttpUrl(data.image) ? data.image : '';
  return (
    <aside className="mb-6 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-sm md:float-right md:ml-6 md:mb-4 md:w-72 dark:border-slate-800 dark:bg-slate-900">
      <div className="bg-slate-800 px-3 py-2 text-center text-base font-semibold text-white dark:bg-slate-700">
        {title || 'Untitled'}
      </div>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={title} loading="lazy" className="w-full object-cover" />
      )}
      <dl className="divide-y divide-slate-200 dark:divide-slate-800">
        {data.fields
          .filter((f) => f.key.trim())
          .map((f, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 px-3 py-2">
              <dt className="col-span-2 font-semibold text-slate-600 dark:text-slate-400">{f.key}</dt>
              <dd className="col-span-3">{f.value}</dd>
            </div>
          ))}
      </dl>
    </aside>
  );
}

function BlockView({ block, ctx }: { block: Block; ctx: Ctx }) {
  switch (block.type) {
    case 'heading': {
      const Tag = block.level === 2 ? 'h2' : 'h3';
      const cls =
        block.level === 2
          ? 'mt-8 border-b border-slate-200 pb-1 text-2xl font-semibold dark:border-slate-800'
          : 'mt-6 text-xl font-semibold';
      return (
        <Tag id={block.id} className={cls}>
          <Inlines nodes={block.children} ctx={ctx} />
        </Tag>
      );
    }
    case 'paragraph':
      return (
        <p>
          <Inlines nodes={block.children} ctx={ctx} />
        </p>
      );
    case 'figure':
      if (!isHttpUrl(block.src)) return null;
      return (
        <figure className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.caption} loading="lazy" className="w-full object-cover" />
          {block.caption && (
            <figcaption className="px-3 py-2 text-center text-sm text-slate-600 dark:text-slate-400">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
  }
}

function Inlines({ nodes, ctx }: { nodes: Inline[]; ctx: Ctx }) {
  return (
    <>
      {nodes.map((node, i) => (
        <InlineNode key={i} node={node} ctx={ctx} />
      ))}
    </>
  );
}

function InlineNode({ node, ctx }: { node: Inline; ctx: Ctx }) {
  switch (node.type) {
    case 'text':
      return <>{node.value}</>;
    case 'bold':
      return (
        <strong className="font-semibold">
          <Inlines nodes={node.children} ctx={ctx} />
        </strong>
      );
    case 'italic':
      return (
        <em>
          <Inlines nodes={node.children} ctx={ctx} />
        </em>
      );
    case 'link':
      if (!isHttpUrl(node.href)) return <>{node.children.map(() => null)}</>;
      return (
        <a
          href={node.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-700 underline underline-offset-2 hover:text-sky-900 dark:text-sky-400 dark:hover:text-sky-300"
        >
          <Inlines nodes={node.children} ctx={ctx} />
        </a>
      );
    case 'wiki': {
      const href = `/${ctx.world}/${node.slug}`;
      if (ctx.existing.has(node.slug)) {
        return (
          <Link href={href} className="text-sky-700 hover:underline dark:text-sky-400">
            {node.page}
          </Link>
        );
      }
      // red link: page not created yet
      return (
        <a
          href={href}
          title="This page doesn't exist yet. Create it!"
          className="font-medium text-red-600 underline decoration-dotted underline-offset-2 dark:text-red-400"
        >
          {node.page}
        </a>
      );
    }
    case 'image':
      if (!isHttpUrl(node.src)) return null;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={node.src} alt={node.alt} loading="lazy" className="inline-block max-h-40 rounded-md align-middle" />
      );
  }
}
