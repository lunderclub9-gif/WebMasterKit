import { Moon, Sun } from 'lucide-react';
import type { LocaleCode, ThemeMode } from '../lib/database/types';
import type { UiDictionary } from '../lib/i18n/translations';

interface FooterProps {
  dict: UiDictionary;
  theme: ThemeMode;
  locale: LocaleCode;
  onToggleTheme: () => void;
  onChangeLocale: (locale: LocaleCode) => void;
  onNavigate: (path: string) => void;
}

export function Footer({
  dict,
  theme,
  locale,
  onToggleTheme,
  onChangeLocale,
  onNavigate,
}: FooterProps) {
  const linkClass =
    'text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap';

  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-base font-bold text-[var(--text-primary)]">{dict.brand}</p>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {dict.footer.tagline}
            </p>
            <p className="mt-3 text-xs text-[var(--text-muted)]">{dict.footer.noAccountNotice}</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Categories</h2>
            <ul className="mt-3 flex flex-col gap-2">
              <li><a href="/category/seo" onClick={(e) => { e.preventDefault(); onNavigate('/category/seo'); }} className={linkClass}>{dict.categories.seo}</a></li>
              <li><a href="/category/developer" onClick={(e) => { e.preventDefault(); onNavigate('/category/developer'); }} className={linkClass}>{dict.categories.developer}</a></li>
              <li><a href="/category/converters" onClick={(e) => { e.preventDefault(); onNavigate('/category/converters'); }} className={linkClass}>{dict.categories.converters}</a></li>
              <li><a href="/category/text" onClick={(e) => { e.preventDefault(); onNavigate('/category/text'); }} className={linkClass}>{dict.categories.text}</a></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Platform</h2>
            <ul className="mt-3 flex flex-col gap-2">
              <li><a href="/workflows" onClick={(e) => { e.preventDefault(); onNavigate('/workflows'); }} className={linkClass}>{dict.nav.workflows}</a></li>
              <li><a href="/guides" onClick={(e) => { e.preventDefault(); onNavigate('/guides'); }} className={linkClass}>{dict.nav.guides}</a></li>
              <li><a href="/data" onClick={(e) => { e.preventDefault(); onNavigate('/data'); }} className={linkClass}>{dict.footer.dataSync}</a></li>
              <li><a href="/about" onClick={(e) => { e.preventDefault(); onNavigate('/about'); }} className={linkClass}>{dict.footer.about}</a></li>
              <li><a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('/contact'); }} className={linkClass}>{dict.footer.contact}</a></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Legal & Preferences</h2>
            <ul className="mt-3 flex flex-col gap-2">
              <li><a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('/privacy'); }} className={linkClass}>{dict.footer.privacy}</a></li>
              <li><a href="/cookies" onClick={(e) => { e.preventDefault(); onNavigate('/cookies'); }} className={linkClass}>{dict.footer.cookies}</a></li>
              <li><a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('/terms'); }} className={linkClass}>{dict.footer.terms}</a></li>
            </ul>

            <div className="mt-5 flex items-center gap-2.5">
              <label htmlFor="footer-lang" className="sr-only">Language</label>
              <select
                id="footer-lang"
                value={locale}
                onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="en">English (EN)</option>
                <option value="fr">Français (FR)</option>
                <option value="ar">العربية (AR · RTL)</option>
              </select>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? dict.actions.themeLight : dict.actions.themeDark}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
          <p>{dict.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
