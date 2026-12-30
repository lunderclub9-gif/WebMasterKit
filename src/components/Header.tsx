import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { UiDictionary } from '../lib/i18n/translations';

interface HeaderProps {
  dict: UiDictionary;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ dict, currentPath, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: dict.nav.tools, path: '/tools' },
    { label: dict.nav.seo, path: '/category/seo' },
    { label: dict.nav.developer, path: '/category/developer' },
    { label: dict.nav.workflows, path: '/workflows' },
    { label: dict.nav.guides, path: '/guides' },
  ];

  const handleLink = (path: string) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-6">
        {/* Zone 1: Single text brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          {dict.brand}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[var(--text-primary)] underline decoration-[var(--accent)] decoration-2 underline-offset-8'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('/tools')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            {dict.nav.browseTools}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[
              { label: dict.nav.home, path: '/' },
              ...navItems,
              { label: dict.nav.converters, path: '/category/converters' },
              { label: dict.nav.text, path: '/category/text' },
              { label: dict.nav.data, path: '/data' },
              { label: dict.nav.about, path: '/about' },
              { label: dict.nav.contact, path: '/contact' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  currentPath === item.path
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
