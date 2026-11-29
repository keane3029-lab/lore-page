import type { LorePageData } from './loreParser';

export const WORLD = 'aethoria';

export const kiraPage: LorePageData = {
  world: WORLD,
  slug: 'kira-stormvale',
  title: 'Kira Stormvale',
  mode: 'simple',
  body: `! Overview
Kira Stormvale is a -wandering bard- who travels the coast of _Aethoria_ with a battered lute. She is a well-known face in [Ashgrove City], and she always opens conversations with hi-bold- energy.

Kira is _extremely_ loyal to her friends. Her song about the drowned lighthouse is still sung in taverns, and nobody has managed to sing it without crying yet.

[img: https://picsum.photos/seed/kira-stage/900/500 | Kira performing at the Ashgrove harbor]

! Early life
Born in a fishing village, Kira left home at sixteen with nothing but a lute and a map. Her first stop was the [Ashgrove City] docks. Read more about bards on [Wikipedia](https://en.wikipedia.org/wiki/Bard), or check the [Lost Map Archive] for her original route.

! Legacy
Scholars argue about whether her songs are history or myth. Kira just laughs and tunes her strings.`,
  infobox: {
    image: 'https://picsum.photos/seed/kira-portrait/600/750',
    fields: [
      { key: 'Age', value: '24' },
      { key: 'Status', value: 'Alive' },
      { key: 'Occupation', value: 'Bard, cartographer-in-training' },
      { key: 'Home', value: 'Ashgrove City' },
      { key: 'Signature item', value: 'A battered lute named Mildred' },
    ],
  },
  gallery: [
    { url: 'https://picsum.photos/seed/kira-gallery-1/800/600', caption: 'Kira at the lighthouse ruins' },
    { url: 'https://picsum.photos/seed/kira-gallery-2/800/600', caption: 'Traveling the coast road' },
  ],
};

export const ashgrovePage: LorePageData = {
  world: WORLD,
  slug: 'ashgrove-city',
  title: 'Ashgrove City',
  mode: 'simple',
  body: `! Overview
Ashgrove City is a harbor town built on terraced cliffs. It is famous for its lantern festival and its -extremely- loud taverns.

! Notable residents
[Kira Stormvale] performs here most weeks. The city council is still arguing with the [Lost Map Archive] about a missing mural.`,
  infobox: {
    image: 'https://picsum.photos/seed/ashgrove/600/400',
    fields: [
      { key: 'Type', value: 'City' },
      { key: 'Population', value: '12,000' },
      { key: 'Region', value: 'Eastern Coast' },
    ],
  },
  gallery: [],
};

export const samplePages: LorePageData[] = [kiraPage, ashgrovePage];

export function getPage(world: string, slug: string): LorePageData | undefined {
  return samplePages.find((p) => p.world === world && p.slug === slug);
}

export function getExistingSlugs(world: string): string[] {
  return samplePages.filter((p) => p.world === world).map((p) => p.slug);
}
