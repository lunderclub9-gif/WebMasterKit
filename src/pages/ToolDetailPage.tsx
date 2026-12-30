import { Star } from 'lucide-react';
import { getToolById, type ToolDefinition } from '../data/tools';
import { ToolWorkspace } from '../components/ToolWorkspace';
import { ToolCard } from '../components/ToolCard';
import type { LocaleCode } from '../lib/database/types';
import type { UiDictionary } from '../lib/i18n/translations';

interface ToolDetailPageProps {
  tool: ToolDefinition;
  dict: UiDictionary;
  locale: LocaleCode;
  isFavorite: boolean;
  favorites: string[];
  handoffData?: string;
  onNavigate: (path: string) => void;
  onSendToTool: (targetToolId: string, payload: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

export function ToolDetailPage({
  tool,
  dict,
  locale,
  isFavorite,
  favorites,
  handoffData,
  onNavigate,
  onSendToTool,
  onToggleFavorite,
}: ToolDetailPageProps) {
  const title = locale === 'fr' ? tool.nameFr : tool.name;
  const relatedTools = tool.relatedIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolDefinition => Boolean(t));

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6">
      {/* Breadcrumb & Header */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
        <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-[var(--text-primary)]">
          {dict.nav.home}
        </a>
        <span aria-hidden="true" className="mx-1.5">/</span>
        <a
          href={`/category/${tool.category}`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(`/category/${tool.category}`);
          }}
          className="hover:text-[var(--text-primary)]"
        >
          {dict.categories[tool.category]}
        </a>
        <span aria-hidden="true" className="mx-1.5">/</span>
        <span className="text-[var(--text-secondary)]">{title}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{tool.intro}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(tool.id)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0"
        >
          <Star
            className="h-3.5 w-3.5"
            fill={isFavorite ? 'var(--accent)' : 'none'}
            stroke={isFavorite ? 'var(--accent)' : 'currentColor'}
          />
          <span>{isFavorite ? dict.actions.favoriteRemove : dict.actions.favoriteAdd}</span>
        </button>
      </div>

      {locale === 'ar' && dict.arabicFallbackNote && (
        <p className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          {dict.arabicFallbackNote}
        </p>
      )}

      {/* Working Interactive Tool Surface */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <ToolWorkspace
          toolId={tool.id}
          dict={dict}
          handoffData={handoffData}
          onSendToTool={onSendToTool}
        />
        <p className="mt-5 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-muted)]">
          {dict.toolMeta.privacyNote}
        </p>
      </section>

      {/* Original Educational & SEO Content */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.whatItDoes}
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
            {tool.whatItDoes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.howToUse}
          </h2>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] list-decimal pl-5">
            {tool.howToUse.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.practicalExample}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{tool.practicalExample}</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.commonMistakes}
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
            {tool.commonMistakes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.limitations}
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
            {tool.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolMeta.faq}
          </h2>
          <dl className="mt-3 space-y-4">
            {tool.faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="text-sm font-semibold text-[var(--text-primary)]">{faq.question}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-14 border-t border-[var(--border-subtle)] pt-10">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {dict.sections.relatedTools}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {relatedTools.map((rel) => (
              <ToolCard
                key={rel.id}
                tool={rel}
                locale={locale}
                isFavorite={favorites.includes(rel.id)}
                categoryLabel={dict.categories[rel.category]}
                favoriteAddLabel={dict.actions.favoriteAdd}
                favoriteRemoveLabel={dict.actions.favoriteRemove}
                onOpen={(slug) => onNavigate(`/tools/${slug}`)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
