/**
 * LorePage parser.
 *
 * - Simple Mode shorthand  <->  Markdown (lossless round trip for supported syntax)
 * - Markdown  ->  safe AST (no HTML is ever generated; the UI renders the AST as React)
 */

export type LoreMode = 'simple' | 'markdown';

export type LoreInfoField = { key: string; value: string };
export type LoreInfobox = { image: string; fields: LoreInfoField[] };
export type LoreGalleryItem = { url: string; caption: string };

export type LorePageData = {
  world: string;
  slug: string;
  title: string;
  mode: LoreMode;
  body: string;
  infobox: LoreInfobox;
  gallery: LoreGalleryItem[];
};

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'bold'; children: Inline[] }
  | { type: 'italic'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] }
  | { type: 'wiki'; page: string; slug: string }
  | { type: 'image'; src: string; alt: string };

export type Block =
  | { type: 'heading'; level: 2 | 3; id: string; children: Inline[] }
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'figure'; src: string; caption: string };

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isHttpUrl(url: string): boolean {
  return /^https?:\/\/[^\s]+$/i.test(url);
}

type Converter = (...groups: string[]) => string;

/**
 * Replace every match of `re` with a placeholder and store the converted
 * markdown in `store`. Protected chunks are immune to later rewrite passes
 * (so URLs with hyphens/underscores are never mangled).
 */
function protect(src: string, re: RegExp, convert: Converter, store: string[]): string {
  return src.replace(re, (...args: any[]) => {
    const groups = args.slice(1, -2).map((g) => (g ?? '') as string);
    store.push(convert(...groups));
    return `\u0000${store.length - 1}\u0000`;
  });
}

function restore(s: string, store: string[]): string {
  return s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => store[Number(i)]);
}

/* ------------------------------------------------------------------ */
/* conversion: Simple <-> Markdown                                     */
/* ------------------------------------------------------------------ */

export function simpleToMarkdown(src: string): string {
  const store: string[] = [];
  let s = src.replace(/\r\n/g, '\n');

  // 1. protect pictures, external links, and internal page links
  s = protect(
    s,
    /\[img:\s*([^\]|]+?)\s*(?:\|\s*([^\]]*?))?\]/g,
    (url, cap) => `![${(cap ?? '').trim()}](${url.trim()})`,
    store,
  );
  s = protect(
    s,
    /\[([^\[\]]+?)\]\((https?:\/\/[^\s)]+)\)/g,
    (text, url) => `[${text}](${url})`,
    store,
  );
  s = protect(
    s,
    /\[([^\[\]]+?)\](?!\()/g,
    (page) => `[[${page.trim()}]]`,
    store,
  );

  // 2. headings: "! Title" -> "## Title"
  s = s.replace(/^! +(.+)$/gm, '## $1');

  // 3. bold: -text-  (supports hi-bold- ; leaves well-known alone)
  s = s.replace(/([A-Za-z0-9]*)-([^\s-][^\n-]*?[^\s-])-(?![A-Za-z0-9])/g, '$1**$2**');

  // 4. italic: _text_
  s = s.replace(/(^|[^A-Za-z0-9_])_([^_\n]+?)_(?![A-Za-z0-9_])/g, '$1*$2*');

  return restore(s, store);
}

export function markdownToSimple(src: string): string {
  const store: string[] = [];
  let s = src.replace(/\r\n/g, '\n');

  // 1. protect images, wiki links, and external links
  s = protect(
    s,
    /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g,
    (cap, url) => (cap.trim() ? `[img: ${url} | ${cap.trim()}]` : `[img: ${url}]`),
    store,
  );
  s = protect(
    s,
    /\[\[([^\]]+?)\]\]/g,
    (page) => `[${page.trim()}]`,
    store,
  );
  s = protect(
    s,
    /\[([^\]]+?)\]\((https?:\/\/[^\s)]+)\)/g,
    (text, url) => `[${text}](${url})`,
    store,
  );

  // 2. headings
  s = s.replace(/^#{1,3} +(.+)$/gm, '! $1');

  // 3. bold / italic
  s = s.replace(/\*\*([^*\n]+?)\*\*/g, '-$1-');
  s = s.replace(/\*([^*\n]+?)\*/g, '_$1_');

  return restore(s, store);
}

/** Canonical markdown for rendering, regardless of the editing mode. */
export function toMarkdown(mode: LoreMode, body: string): string {
  return mode === 'simple' ? simpleToMarkdown(body) : body;
}

/* ------------------------------------------------------------------ */
/* parsing: markdown -> safe AST                                       */
/* ------------------------------------------------------------------ */

const TOKEN =
  /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)|\[\[([^\[\]]+?)\]\]|\[([^\[\]]+?)\]\((https?:\/\/[^\s)]+)\)|\*\*(.+?)\*\*|\*([^*\n]+?)\*/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;

  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ type: 'text', value: text.slice(last, at) });

    if (m[1] !== undefined) {
      out.push({ type: 'image', alt: m[1], src: m[2] });
    } else if (m[3] !== undefined) {
      const page = m[3].trim();
      out.push({ type: 'wiki', page, slug: slugify(page) });
    } else if (m[4] !== undefined) {
      out.push({ type: 'link', href: m[5], children: parseInline(m[4]) });
    } else if (m[6] !== undefined) {
      out.push({ type: 'bold', children: parseInline(m[6]) });
    } else if (m[7] !== undefined) {
      out.push({ type: 'italic', children: parseInline(m[7]) });
    }

    last = at + m[0].length;
  }

  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

export function parseLore(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length) {
      blocks.push({ type: 'paragraph', children: parseInline(para.join(' ')) });
      para = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (!line) {
      flush();
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      const level: 2 | 3 = heading[1].length === 3 ? 3 : 2;
      blocks.push({
        type: 'heading',
        level,
        id: slugify(heading[2]),
        children: parseInline(heading[2]),
      });
      continue;
    }

    const figure = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/.exec(line);
    if (figure) {
      flush();
      blocks.push({ type: 'figure', src: figure[2], caption: figure[1] });
      continue;
    }

    para.push(line);
  }

  flush();
  return blocks;
}
