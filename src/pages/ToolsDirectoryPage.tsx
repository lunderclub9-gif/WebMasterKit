import { Search } from 'lucide-react';
import { useState } from 'react';
import { TOOLS, type ToolCategory } from '../data/tools';
import { ToolCard } from '../components/ToolCard';
import type { LocaleCode } from '../lib/database/types';
import type { UiDictionary } from '../lib/i18n/translations';

interface ToolsDirectoryPageProps {
  dict: UiDictionary;
  locale: LocaleCode;
  initialCategory?: ToolCategory | 'all';
  initialQuery?: string;
  favorites: string[];
  onNavigate: (path: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

export function ToolsDirectoryPage({
  dict,
  locale,
  initialCategory = 'all',
  initialQuery = '',
  favorites,
  onNavigate,
  onToggleFavorite,
}: ToolsDirectoryPageProps) {
  const [category, setCategory] = useState<ToolCategory | 'all' | 'favorites'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);

  const normalized = query.trim().toLowerCase();
  const filtered = TOOLS.filter((tool) => {
    if (category === 'favorites' && !favorites.includes(tool.id)) return false;
    if (category !== 'all' && category !== 'favorites' && tool.category !== category) return false;
    if (!normalized) return true;
    const haystack = [tool.name, tool.nameFr, tool.shortDescription, tool.shortDescriptionFr, tool.category, ...tool.keywords]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  const tabs: { id: ToolCategory | 'all' | 'favorites'; label: string }[] = [
    { id: 'all', label: dict.categories.all },
    { id: 'seo', label: dict.categories.seo },
    { id: 'developer', label: dict.categories.developer },
    { id: 'converters', label: dict.categories.converters },
    { id: 'text', label: dict.categories.text },
    { id: 'favorites', label: `${dict.sections.favorites} (${favorites.length})` },
  ];

  const heading =
    category === 'all'
      ? dict.sections.allTools
      : category === 'favorites'
        ? dict.sections.favorites
        : dict.categories[category];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs text-[var(--text-muted)]">
          WebMasterKit <span aria-hidden="true" className="mx-1.5">/</span> {heading}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {heading}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Every utility processes your data locally in your browser. No account, no usage quota, no watermarks.
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === tab.id
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="dir-search" className="sr-only">
              {dict.search.label}
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              id="dir-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.search.placeholder}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">{dict.sections.emptySearch}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-4 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)]"
          >
            {dict.sections.clearSearch}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              locale={locale}
              isFavorite={favorites.includes(tool.id)}
              categoryLabel={dict.categories[tool.category]}
              favoriteAddLabel={dict.actions.favoriteAdd}
              favoriteRemoveLabel={dict.actions.favoriteRemove}
              onOpen={(slug) => onNavigate(`/tools/${slug}`)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
