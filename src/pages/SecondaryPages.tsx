import { ArrowRight } from 'lucide-react';
import { WORKFLOWS } from '../data/workflows';
import { GUIDES } from '../data/guides';
import { getToolById } from '../data/tools';
import type { LocaleCode } from '../lib/database/types';

interface NavProps {
  onNavigate: (path: string) => void;
  locale?: LocaleCode;
}

export function WorkflowsPage({ onNavigate, locale = 'en' }: NavProps) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
        Connected Workflows
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        Move cleanly through related tools without re-uploading files. Data is transferred only when you explicitly click a handoff button.
      </p>

      <div className="mt-8 space-y-6">
        {WORKFLOWS.map((wf) => (
          <section key={wf.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              {locale === 'fr' ? wf.titleFr : wf.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{wf.description}</p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {wf.steps.map((step, i) => (
                <button
                  key={step.toolId}
                  type="button"
                  onClick={() => onNavigate(`/tools/${step.toolId}`)}
                  className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <div>
                    <p className="font-mono text-xs text-[var(--text-muted)]">Step {i + 1}</p>
                    <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">{step.label}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{step.purpose}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function GuidesPage({ onNavigate }: NavProps) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
        Practical Guides
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
        Short, practical engineering notes covering browser-side privacy, technical SEO setup, and clean multilingual URLs.
      </p>

      <div className="mt-8 space-y-8">
        {GUIDES.map((guide) => (
          <article key={guide.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <p className="text-xs text-[var(--text-muted)]">
              {guide.category} <span aria-hidden="true" className="mx-1.5">·</span> {guide.readTime}
            </p>
            <h2 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">{guide.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{guide.summary}</p>
            <div className="mt-5 space-y-4 border-t border-[var(--border-subtle)] pt-5">
              {guide.sections.map((sec) => (
                <div key={sec.heading}>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{sec.heading}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{sec.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
              {guide.relatedToolIds.map((id) => {
                const t = getToolById(id);
                if (!t) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigate(`/tools/${t.slug}`)}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    {t.name} →
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function InfoPage({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{subtitle}</p>
      <div className="mt-8 space-y-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        {sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function NotFoundPage({ onNavigate }: NavProps) {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center sm:px-6">
      <p className="font-mono text-sm text-[var(--accent)]">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">Page not found</h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        The page you requested does not exist. Return home or browse all 15 free browser tools.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)]"
        >
          Go home
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/tools')}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
        >
          Browse tools
        </button>
      </div>
    </div>
  );
}
