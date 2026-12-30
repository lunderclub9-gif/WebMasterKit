import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { TOOLS, type ToolCategory } from '../data/tools';
import { WORKFLOWS } from '../data/workflows';
import { ToolCard } from '../components/ToolCard';
import type { LocaleCode, ToolHistoryEntry } from '../lib/database/types';
import type { UiDictionary } from '../lib/i18n/translations';

const HERO_IMAGE = '/src/assets/images/hero_architectural_dark_1798660691927.jpg';

interface HomePageProps {
  dict: UiDictionary;
  locale: LocaleCode;
  favorites: string[];
  history: ToolHistoryEntry[];
  onNavigate: (path: string) => void;
  onSearchSubmit: (query: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

export function HomePage({
  dict,
  locale,
  favorites,
  history,
  onNavigate,
  onSearchSubmit,
  onToggleFavorite,
}: HomePageProps) {
  const [query, setQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const popularTools = TOOLS.filter((t) => t.popular).slice(0, 6);
  const recentTools = history
    .map((h) => TOOLS.find((t) => t.id === h.toolId))
    .filter((t): t is (typeof TOOLS)[number] => Boolean(t))
    .slice(0, 3);

  const categories: { id: ToolCategory; label: string; count: number; summary: string }[] = [
    {
      id: 'developer',
      label: dict.categories.developer,
      count: TOOLS.filter((t) => t.category === 'developer').length,
      summary: 'JSON, Base64, URL encoding, regex debugging, HTML, CSS, and entities.',
    },
    {
      id: 'seo',
      label: dict.categories.seo,
      count: TOOLS.filter((t) => t.category === 'seo').length,
      summary: 'Meta tags, Open Graph previews, robots.txt validation, and XML sitemaps.',
    },
    {
      id: 'converters',
      label: dict.categories.converters,
      count: TOOLS.filter((t) => t.category === 'converters').length,
      summary: 'Bidirectional YAML, JSON, and quoted multiline CSV conversion.',
    },
    {
      id: 'text',
      label: dict.categories.text,
      count: TOOLS.filter((t) => t.category === 'text').length,
      summary: 'Unicode word counts, reading time, and accent-safe URL slug generation.',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query.trim());
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-stretch gap-8 py-12 lg:grid-cols-12 lg:py-16">
        <div className="flex flex-col justify-center lg:col-span-7">
          <h1 className="text-balance font-display text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {dict.hero.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            {dict.hero.subtitle}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row">
            <label htmlFor="home-search" className="sr-only">
              {dict.search.label}
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="home-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.search.placeholder}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
            >
              {locale === 'fr' ? 'Chercher' : locale === 'ar' ? 'بحث' : 'Find Tool'}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/tools')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              <span>{dict.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/workflows')}
              className="text-sm font-medium text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
            >
              {dict.hero.secondaryCta}
            </button>
          </div>

          <p className="mt-6 text-xs text-[var(--text-muted)]">{dict.hero.trustLine}</p>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-72 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:h-full lg:min-h-[340px]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Matte dark obsidian aluminum and smoked glass layers representing precision developer utilities"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#191920] via-[#111116] to-[#2c1218]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
              <p className="font-mono text-xs tabular-nums text-white/80">15 Utilities · Local Processing · Free</p>
              <p className="mt-1 font-display text-base font-semibold leading-snug text-white sm:text-lg">
                Built for daily technical work without accounts or upload queues.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Used (when populated) */}
      {recentTools.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] py-10">
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {dict.sections.recent}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {recentTools.map((tool) => (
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
        </section>
      )}

      {/* Categories Strip */}
      <section className="border-t border-[var(--border-subtle)] py-12">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.sections.categories}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate(`/category/${cat.id}`)}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]"
            >
              <div>
                <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{cat.count} tools</p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-[var(--text-primary)]">{cat.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{cat.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                Browse category <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Utilities */}
      <section className="border-t border-[var(--border-subtle)] py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {dict.sections.popular}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/tools')}
            className="text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            {dict.sections.allTools} ({TOOLS.length})
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((tool) => (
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
      </section>

      {/* Connected Workflows */}
      <section className="border-t border-[var(--border-subtle)] py-12">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.sections.workflowsTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          {dict.sections.workflowsSubtitle}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {WORKFLOWS.map((wf) => (
            <div
              key={wf.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {locale === 'fr' ? wf.titleFr : wf.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{wf.description}</p>
                <ol className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                  {wf.steps.map((step, i) => (
                    <li key={step.toolId} className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/tools/${step.toolId}`)}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                      >
                        {i + 1}. {step.label}
                      </button>
                      <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                    </li>
                  ))}
                </ol>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/tools/${wf.steps[0].toolId}`)}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                Start workflow <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
