'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();

  // Prevent hydration mismatch by only rendering after mount
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-11 w-11" />;
  }

  return (
    <button
      onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}
      className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-text hover:bg-background"
      aria-label="Toggle theme"
      aria-pressed={resolvedTheme === 'dark'}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 motion-safe:transition-transform dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 motion-safe:transition-transform dark:rotate-0 dark:scale-100" />
    </button>
  );
}
