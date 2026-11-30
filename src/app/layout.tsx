import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AuthProvider } from '@/components/AuthProvider';
import { HeaderAuth } from '@/components/HeaderAuth';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'LorePage', template: '%s · LorePage' },
  description: 'An ad-free, lightweight wiki. No banners, no tracking walls, just lore.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f1e7' },
    { media: '(prefers-color-scheme: dark)', color: '#15120f' },
  ],
};

// Runs before paint so dark mode never flashes. Static string, no user input.
const themeScript = `(function(){try{var t=localStorage.getItem('lorepage-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">
        <AuthProvider>
        <header className="lp-rule border-b">
          <div className="mx-auto flex max-w-5xl items-baseline justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight" style={{ fontFamily: 'var(--serif)' }}>
              LorePage
            </Link>
            <div className="flex items-center gap-5">
              <HeaderAuth />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-5 py-12">{children}</main>
        <footer className="lp-rule mx-auto max-w-5xl border-t px-5 py-6 text-xs lp-muted">
          <span className="lp-kicker mr-3 text-[0.65rem]">LorePage</span>
          Zero ads. Zero trackers. Just the lore.
        </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
