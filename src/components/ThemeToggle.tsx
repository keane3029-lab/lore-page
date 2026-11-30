'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('lorepage-theme', next ? 'dark' : 'light');
    } catch {
      /* storage unavailable; theme still applies for this session */
    }
    setDark(next);
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle light and dark mode"
      className="lp-rule rounded-full border p-2 hover:opacity-70"
      style={{ color: 'var(--ink)' }}
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}
