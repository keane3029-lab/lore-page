# LorePage

An ad-free, lightweight wiki engine. Think Fandom, minus the ads and the bloat.

Pages live at `/[world]/[slug]`, for example `/aethoria/kira-stormvale`.

## Stack
- Next.js (App Router) + React
- Tailwind CSS (class-based light/dark mode)
- Lucide icons

## Features
- Simple Mode shorthand (`-bold-`, `_italic_`, `! Heading`, `[Page]`, `[img: url | caption]`)
- Markdown Mode (`**bold**`, `*italic*`, `## Heading`, `[[Page]]`, `![caption](url)`)
- Lossless toggling between the two modes
- Live preview (split-screen on desktop, tabs on mobile)
- Infobox (title, portrait image, custom key-value fields)
- Image gallery section
- Red links for pages that do not exist yet
- Safe rendering: no `dangerouslySetInnerHTML`, only http(s) URLs allowed

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy
Push to `main` and import the repo into Vercel. The default Next.js settings work out of the box.
