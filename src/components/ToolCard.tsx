import { ArrowUpRight, Star } from 'lucide-react';
import type { ToolDefinition } from '../data/tools';
import type { LocaleCode } from '../lib/database/types';

interface ToolCardProps {
  tool: ToolDefinition;
  locale: LocaleCode;
  isFavorite: boolean;
  categoryLabel: string;
  favoriteAddLabel: string;
  favoriteRemoveLabel: string;
  onOpen: (slug: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

export function ToolCard({
  tool,
  locale,
  isFavorite,
  categoryLabel,
  favoriteAddLabel,
  favoriteRemoveLabel,
  onOpen,
  onToggleFavorite,
}: ToolCardProps) {
  const title = locale === 'fr' ? tool.nameFr : tool.name;
  const description = locale === 'fr' ? tool.shortDescriptionFr : tool.shortDescription;

  return (
    <article className="group flex h-full flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="text-xs text-[var(--text-muted)]">
            <span>{categoryLabel}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>Local</span>
          </div>
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            aria-label={isFavorite ? `${favoriteRemoveLabel}: ${title}` : `${favoriteAddLabel}: ${title}`}
            className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <Star
              className="h-4 w-4"
              fill={isFavorite ? 'var(--accent)' : 'none'}
              stroke={isFavorite ? 'var(--accent)' : 'currentColor'}
            />
          </button>
        </div>

        <h3 className="mt-2 font-display text-base font-semibold tracking-tight text-[var(--text-primary)]">
          <button
            type="button"
            onClick={() => onOpen(tool.slug)}
            className="text-left transition-colors group-hover:text-[var(--accent)] hover:underline"
          >
            {title}
          </button>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
        <button
          type="button"
          onClick={() => onOpen(tool.slug)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)] whitespace-nowrap shrink-0"
        >
          <span>Open tool</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        <span className="text-xs text-[var(--text-muted)]">Free</span>
      </div>
    </article>
  );
}
