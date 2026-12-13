'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Plane, X } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { LogoutButton } from './logout-button';

const links = [
  { href: '/search', label: 'Flights' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/bookings', label: 'My Bookings' },
] as const;

export function Navbar({ account }: { account: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && !menu.current?.contains(event.target))
        setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const items = links
    .filter((link) => account || link.href !== '/bookings')
    .map(({ href, label }) => {
      const active = path === href || (href === '/search' && path === '/');
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          {label}
        </Link>
      );
    });
  return (
    <header className="site-header">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:bg-surface focus:p-3"
      >
        Skip to content
      </a>
      <div className="shell flex items-center gap-1 md:gap-3">
        <Link className="wordmark" href="/" aria-label="SkyBooker home">
          <Plane size={30} aria-hidden />
          SkyBooker
        </Link>
        <nav className="desktop-links" aria-label="Main">
          {items}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
        {!account && (
          <>
            <Link
              href="/signup"
              className="hidden px-3 py-3 font-semibold md:block"
            >
              Sign up
            </Link>
            <Link href="/login" className="signin">
              Sign in
            </Link>
          </>
        )}
        <div className={account ? 'relative' : 'relative md:hidden'} ref={menu}>
          <button
            type="button"
            ref={trigger}
            className="menu-trigger"
            aria-label={account ? 'Account and navigation' : 'Navigation'}
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {account && (
              <>
                <span className="hidden max-w-32 truncate md:block">
                  {account}
                </span>
                <ChevronDown size={17} className="hidden md:block" />
              </>
            )}
            {open ? (
              <X className="md:hidden" />
            ) : (
              <Menu className="md:hidden" />
            )}
          </button>
          <div id="navigation" hidden={!open} className="navigation-menu">
            {account && (
              <p className="break-words px-3 py-2 text-muted">{account}</p>
            )}
            <nav aria-label="Traveler" className="md:hidden">
              {items}
            </nav>
            {account ? (
              <LogoutButton />
            ) : (
              <Link href="/signup" onClick={() => setOpen(false)}>
                Sign up
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
