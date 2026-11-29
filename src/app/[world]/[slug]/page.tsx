import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LoreArticle } from '@/components/LoreArticle';
import { getExistingSlugs, getPage, samplePages } from '@/lib/sampleData';
import { toMarkdown } from '@/lib/loreParser';

type Params = { world: string; slug: string };

export function generateStaticParams(): Params[] {
  return samplePages.map((p) => ({ world: p.world, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { world, slug } = await params;
  const page = getPage(world, slug);
  return { title: page ? page.title : 'Not found' };
}

export default async function WikiPage({ params }: { params: Promise<Params> }) {
  const { world, slug } = await params;
  const page = getPage(world, slug);
  if (!page) notFound();

  return (
    <LoreArticle
      world={page.world}
      title={page.title}
      markdown={toMarkdown(page.mode, page.body)}
      infobox={page.infobox}
      gallery={page.gallery}
      existing={getExistingSlugs(world)}
    />
  );
}
