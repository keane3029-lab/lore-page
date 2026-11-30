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
    <article className="mx-auto w-full max-w-2xl text-[16px] leading-8">
      <p className="lp-kicker mb-3">{world}</p>
      <h1 className="lp-rule mb-8 border-b pb-4 text-5xl font-semibold leading-tight tracking-tight">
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
          <h2 className="lp-rule mb-3 border-b pb-1 text-2xl font-semibold">
            Gallery
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery
              .filter((g) => isHttpUrl(g.url))
              .map((g, i) => (
                <figure key={i} className="lp-panel overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt={g.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  {g.caption && (
                    <figcaption className="px-3 py-2 text-sm lp-muted">{g.caption}</figcaption>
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
    <aside className="lp-panel mb-8 w-full overflow-hidden text-sm md:float-right md:ml-8 md:mb-6 md:w-72">
      <div className="px-4 py-3 text-center font-serif text-xl font-semibold" style={{ background: 'var(--accent)', color: 'var(--paper)' }}>
        {title || 'Untitled'}
      </div>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={title} loading="lazy" className="w-full object-cover" />
      )}
      <dl className="lp-rule divide-y">
        {data.fields
          .filter((f) => f.key.trim())
          .map((f, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 px-3 py-2">
              <dt className="lp-kicker col-span-2 pt-0.5 text-[0.65rem] lp-muted">{f.key}</dt>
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
          ? 'lp-rule mt-12 border-b pb-2 text-3xl font-semibold'
          : 'mt-8 text-2xl font-semibold';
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
        <figure className="lp-panel my-8 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.caption} loading="lazy" className="w-full object-cover" />
          {block.caption && (
            <figcaption className="px-3 py-2 text-center text-sm lp-muted">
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
          className="lp-link"
        >
          <Inlines nodes={node.children} ctx={ctx} />
        </a>
      );
    case 'wiki': {
      const href = `/${ctx.world}/${node.slug}`;
      if (ctx.existing.has(node.slug)) {
        return (
          <Link href={href} className="lp-link">
            {node.page}
          </Link>
        );
      }
      // red link: page not created yet
      return (
        <a
          href={href}
          title="This page doesn't exist yet. Create it!"
          className="font-medium text-red-700 underline decoration-dotted underline-offset-2 dark:text-red-400"
        >
          {node.page}
        </a>
      );
    }
    case 'image':
      if (!isHttpUrl(node.src)) return null;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={node.src} alt={node.alt} loading="lazy" className="inline-block max-h-40 align-middle" />
      );
  }
}
