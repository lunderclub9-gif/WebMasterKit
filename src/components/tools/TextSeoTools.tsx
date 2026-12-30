import { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { CopyButton, DownloadButton } from '../ActionButton';
import { triggerFileDownload, isSafeHttpUrl } from '../../lib/tools/types';
import { countTextStats, WORD_COUNTER_EXAMPLE } from '../../lib/tools/wordCounter';
import { generateSlug, SLUG_EXAMPLE } from '../../lib/tools/slug';
import { generateMetaTags, META_TAG_EXAMPLE, type MetaTagInput } from '../../lib/tools/metaTags';
import { extractDisplayDomain, generateOpenGraphTags, type OpenGraphInput } from '../../lib/tools/openGraph';
import { DEFAULT_ROBOTS_RULES, generateRobotsTxt, type RobotsRule } from '../../lib/tools/robotsTxt';
import { generateXmlSitemap, SITEMAP_EXAMPLE } from '../../lib/tools/xmlSitemap';
import type { ToolWorkspaceProps } from './DevConverterTools';

const OG_SAMPLE_BANNER = '/src/assets/images/og_sample_card_1798660690213.jpg';

const fieldClass =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

const monoClass =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

const btnSecondary =
  'inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0';

function parseHandoffJson(raw?: string): Partial<MetaTagInput & OpenGraphInput> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return typeof parsed === 'object' && parsed !== null ? (parsed as Partial<MetaTagInput & OpenGraphInput>) : {};
  } catch {
    return {};
  }
}

export function TextSeoTool({ toolId, dict, handoffData, onSendToTool }: ToolWorkspaceProps) {
  const handoff = parseHandoffJson(handoffData);

  // Tool 10: Word Counter
  const [wcText, setWcText] = useState(handoffData && toolId === 'word-counter' ? handoffData : '');

  // Tool 11: Slug Generator
  const [slugInput, setSlugInput] = useState('');
  const [slugSep, setSlugSep] = useState<'-' | '_'>('-');
  const [slugLower, setSlugLower] = useState(true);
  const [slugMax, setSlugMax] = useState('');

  // Tool 12: Meta Tags
  const [meta, setMeta] = useState<MetaTagInput>({
    title: handoff.title ?? META_TAG_EXAMPLE.title,
    description: handoff.description ?? META_TAG_EXAMPLE.description,
    canonicalUrl: handoff.canonicalUrl ?? META_TAG_EXAMPLE.canonicalUrl,
    robots: handoff.robots ?? 'index, follow',
    author: handoff.author ?? '',
    ogType: 'website',
    ogImage: handoff.ogImage ?? '',
    twitterCard: 'summary_large_image',
    siteName: handoff.siteName ?? 'WebMasterKit',
  });

  // Tool 13: Open Graph Preview
  const [og, setOg] = useState<OpenGraphInput>({
    title: handoff.title ?? 'WebMasterKit – Free Online Tools for Developers & SEO',
    description:
      handoff.description ??
      'Format JSON, convert YAML and CSV, test regex patterns, and generate clean SEO metadata locally in your browser.',
    url: handoff.url ?? handoff.canonicalUrl ?? 'https://example.com/',
    imageUrl: handoff.imageUrl ?? handoff.ogImage ?? OG_SAMPLE_BANNER,
    siteName: handoff.siteName ?? 'WebMasterKit',
    type: 'website',
  });
  const [ogImageBroken, setOgImageBroken] = useState(false);

  // Tool 14: Robots.txt
  const [rules, setRules] = useState<RobotsRule[]>(DEFAULT_ROBOTS_RULES);
  const [sitemapUrl, setSitemapUrl] = useState(
    handoffData && toolId === 'robots-txt-generator' && isSafeHttpUrl(handoffData)
      ? handoffData
      : 'https://example.com/sitemap.xml'
  );

  // Tool 15: XML Sitemap
  const [sitemapInput, setSitemapInput] = useState(SITEMAP_EXAMPLE);
  const [defaultLastMod, setDefaultLastMod] = useState('');
  const [defaultFreq, setDefaultFreq] = useState<'' | 'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [defaultPriority, setDefaultPriority] = useState('0.8');

  // --- Tool 10: Word & Character Counter ---
  if (toolId === 'word-counter') {
    const stats = countTextStats(wcText);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setWcText(WORD_COUNTER_EXAMPLE)} className={btnSecondary}>
            {dict.actions.example}
          </button>
          <button type="button" onClick={() => setWcText('')} className={btnSecondary}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>{dict.actions.clear}</span>
          </button>
          <CopyButton value={wcText} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Words', value: stats.words },
            { label: 'Characters', value: stats.characters },
            { label: 'No spaces', value: stats.charactersNoSpaces },
            { label: 'Sentences', value: stats.sentences },
            { label: 'Paragraphs', value: stats.paragraphs },
            { label: 'Reading time', value: stats.readingTimeLabel },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">{item.value}</p>
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="wc-input" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Text to analyze
          </label>
          <textarea
            id="wc-input"
            rows={10}
            value={wcText}
            onChange={(e) => setWcText(e.target.value)}
            placeholder="Start typing or paste text here for live counts..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>
    );
  }

  // --- Tool 11: Slug Generator ---
  if (toolId === 'slug-generator') {
    const parsedMax = Number(slugMax);
    const slug = generateSlug(slugInput, {
      separator: slugSep,
      lowercase: slugLower,
      maxLength: parsedMax > 0 ? parsedMax : undefined,
    });
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setSlugInput(SLUG_EXAMPLE)} className={btnSecondary}>
            {dict.actions.example}
          </button>
          <button type="button" onClick={() => setSlugInput('')} className={btnSecondary}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>{dict.actions.clear}</span>
          </button>
        </div>

        <div>
          <label htmlFor="slug-source" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Title or phrase (English & French accents supported)
          </label>
          <input
            id="slug-source"
            type="text"
            value={slugInput}
            onChange={(e) => setSlugInput(e.target.value)}
            placeholder="Enter a title such as: Guide complet d'optimisation SEO..."
            className={fieldClass}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Separator:</span>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setSlugSep('-')}
                className={`rounded px-2.5 py-1 text-xs font-medium ${slugSep === '-' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                Hyphen (-)
              </button>
              <button
                type="button"
                onClick={() => setSlugSep('_')}
                className={`rounded px-2.5 py-1 text-xs font-medium ${slugSep === '_' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                Underscore (_)
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <input type="checkbox" checked={slugLower} onChange={(e) => setSlugLower(e.target.checked)} className="accent-[var(--accent)]" />
            <span>Lowercase</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>Max length:</span>
            <input
              type="number"
              min={0}
              max={200}
              value={slugMax}
              onChange={(e) => setSlugMax(e.target.value)}
              placeholder="None"
              className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
            />
          </label>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Generated URL preview</p>
              <p className="mt-1 break-all font-mono text-sm text-[var(--text-primary)]">
                https://example.com/{slug || 'your-clean-slug'}
              </p>
            </div>
            <CopyButton value={slug} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
          </div>
        </div>
      </div>
    );
  }

  // --- Tool 12: Meta Tag Generator ---
  if (toolId === 'meta-tag-generator') {
    const out = generateMetaTags(meta);
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="meta-title" className="text-xs font-semibold text-[var(--text-secondary)]">Page title</label>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{out.titleLength} chars</span>
            </div>
            <input id="meta-title" className={fieldClass} value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
          </div>
          <div>
            <label htmlFor="meta-site" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Site name</label>
            <input id="meta-site" className={fieldClass} value={meta.siteName} onChange={(e) => setMeta({ ...meta, siteName: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="meta-desc" className="text-xs font-semibold text-[var(--text-secondary)]">Meta description</label>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{out.descriptionLength} chars</span>
            </div>
            <textarea id="meta-desc" rows={3} className={fieldClass} value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} />
          </div>
          <div>
            <label htmlFor="meta-canonical" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Canonical URL</label>
            <input id="meta-canonical" className={fieldClass} placeholder="https://example.com/page" value={meta.canonicalUrl} onChange={(e) => setMeta({ ...meta, canonicalUrl: e.target.value })} />
          </div>
          <div>
            <label htmlFor="meta-robots" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Robots directive</label>
            <select id="meta-robots" className={fieldClass} value={meta.robots} onChange={(e) => setMeta({ ...meta, robots: e.target.value })}>
              <option value="index, follow">index, follow</option>
              <option value="noindex, follow">noindex, follow</option>
              <option value="index, nofollow">index, nofollow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </div>
          <div>
            <label htmlFor="meta-og-img" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Open Graph image URL</label>
            <input id="meta-og-img" className={fieldClass} placeholder="https://example.com/og.jpg" value={meta.ogImage} onChange={(e) => setMeta({ ...meta, ogImage: e.target.value })} />
          </div>
          <div>
            <label htmlFor="meta-twitter" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Twitter / X card type</label>
            <select id="meta-twitter" className={fieldClass} value={meta.twitterCard} onChange={(e) => setMeta({ ...meta, twitterCard: e.target.value as 'summary_large_image' | 'summary' })}>
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </div>
        </div>

        {/* Search snippet preview */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Approximate search snippet preview (actual display varies)</p>
          <p className="mt-2 truncate text-xs text-[var(--text-secondary)]">{meta.canonicalUrl || 'https://example.com/'}</p>
          <p className="mt-0.5 font-display text-lg font-semibold text-[var(--text-primary)]">{meta.title || 'Page title preview'}</p>
          <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">{meta.description || 'Meta description preview text.'}</p>
        </div>

        {out.warnings.length > 0 && (
          <ul className="space-y-1.5 rounded-lg border border-[var(--status-warn)]/35 bg-[var(--status-warn-bg)] px-4 py-3 text-xs text-[var(--status-warn)]">
            {out.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="meta-output" className="text-xs font-semibold text-[var(--text-secondary)]">Generated HTML tags</label>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton value={out.html} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
              <button
                type="button"
                onClick={() =>
                  onSendToTool(
                    'open-graph-preview',
                    JSON.stringify({
                      title: meta.title,
                      description: meta.description,
                      url: meta.canonicalUrl,
                      imageUrl: meta.ogImage || OG_SAMPLE_BANNER,
                      siteName: meta.siteName,
                    })
                  )
                }
                className={btnSecondary}
              >
                <span>{dict.actions.sendTo} OG Preview</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="meta-output" rows={11} readOnly value={out.html} className={monoClass} />
        </div>
      </div>
    );
  }

  // --- Tool 13: Open Graph Preview ---
  if (toolId === 'open-graph-preview') {
    const out = generateOpenGraphTags(og);
    const domain = extractDisplayDomain(og.url);
    const showImage = !!og.imageUrl.trim() && !ogImageBroken && (og.imageUrl.startsWith('/') || isSafeHttpUrl(og.imageUrl));

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3.5">
            <div>
              <label htmlFor="og-title" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Title</label>
              <input id="og-title" className={fieldClass} value={og.title} onChange={(e) => setOg({ ...og, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="og-desc" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Description</label>
              <textarea id="og-desc" rows={3} className={fieldClass} value={og.description} onChange={(e) => setOg({ ...og, description: e.target.value })} />
            </div>
            <div>
              <label htmlFor="og-url" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Page URL</label>
              <input id="og-url" className={fieldClass} value={og.url} onChange={(e) => setOg({ ...og, url: e.target.value })} />
            </div>
            <div>
              <label htmlFor="og-image" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Image URL</label>
              <input
                id="og-image"
                className={fieldClass}
                value={og.imageUrl}
                onChange={(e) => {
                  setOgImageBroken(false);
                  setOg({ ...og, imageUrl: e.target.value });
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">Social card preview</p>
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="aspect-video w-full overflow-hidden bg-[var(--bg-elevated)]">
                {showImage ? (
                  <img
                    src={og.imageUrl}
                    alt={og.title || 'Open Graph card preview'}
                    referrerPolicy="no-referrer"
                    onError={() => setOgImageBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-6 text-center text-xs text-[var(--text-muted)]">
                    No preview image loaded. Social platforms require a publicly reachable HTTPS image URL.
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs text-[var(--text-muted)]">{domain}</p>
                <p className="mt-1 font-display text-base font-semibold text-[var(--text-primary)]">{og.title || 'Untitled page'}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">{og.description || 'Description preview.'}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Note: No remote metadata was fetched. Entered image URLs are not verified for external accessibility, size, or CORS rules.
            </p>
          </div>
        </div>

        {out.warnings.length > 0 && (
          <ul className="space-y-1 rounded-lg border border-[var(--status-warn)]/35 bg-[var(--status-warn-bg)] px-4 py-3 text-xs text-[var(--status-warn)]">
            {out.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="og-output" className="text-xs font-semibold text-[var(--text-secondary)]">Generated Open Graph tags</label>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton value={out.html} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
              <button type="button" onClick={() => onSendToTool('robots-txt-generator', og.url)} className={btnSecondary}>
                <span>{dict.actions.sendTo} Robots.txt</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="og-output" rows={7} readOnly value={out.html} className={monoClass} />
        </div>
      </div>
    );
  }

  // --- Tool 14: Robots.txt Generator ---
  if (toolId === 'robots-txt-generator') {
    const out = generateRobotsTxt(rules, sitemapUrl);
    const updateRule = (id: string, patch: Partial<RobotsRule>) => {
      setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    };
    const addRule = () => {
      setRules((prev) => [
        ...prev,
        { id: `rule-${Date.now()}`, userAgent: 'Googlebot', allow: '/', disallow: '', crawlDelay: '' },
      ]);
    };

    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--text-secondary)]">
          Security notice: robots.txt is publicly readable and only guides compliant crawlers. It is not a security or access-control mechanism.
        </div>

        <div className="space-y-4">
          {rules.map((rule, idx) => (
            <div key={rule.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <p className="text-xs font-semibold text-[var(--text-primary)]">Rule group {idx + 1}</p>
                {rules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRules((prev) => prev.filter((r) => r.id !== rule.id))}
                    className="inline-flex items-center gap-1 text-xs text-[var(--status-err)] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor={`ua-${rule.id}`} className="mb-1 block text-xs text-[var(--text-secondary)]">User-agent</label>
                  <input id={`ua-${rule.id}`} className={fieldClass} value={rule.userAgent} onChange={(e) => updateRule(rule.id, { userAgent: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`cd-${rule.id}`} className="mb-1 block text-xs text-[var(--text-secondary)]">Crawl-delay (optional seconds)</label>
                  <input id={`cd-${rule.id}`} className={fieldClass} value={rule.crawlDelay ?? ''} onChange={(e) => updateRule(rule.id, { crawlDelay: e.target.value })} placeholder="e.g. 10" />
                </div>
                <div>
                  <label htmlFor={`allow-${rule.id}`} className="mb-1 block text-xs text-[var(--text-secondary)]">Allow paths (one per line)</label>
                  <textarea id={`allow-${rule.id}`} rows={2} className={monoClass} value={rule.allow} onChange={(e) => updateRule(rule.id, { allow: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`disallow-${rule.id}`} className="mb-1 block text-xs text-[var(--text-secondary)]">Disallow paths (one per line)</label>
                  <textarea id={`disallow-${rule.id}`} rows={2} className={monoClass} value={rule.disallow} onChange={(e) => updateRule(rule.id, { disallow: e.target.value })} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="robots-sitemap" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Sitemap URL</label>
            <input id="robots-sitemap" className={fieldClass} value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} placeholder="https://example.com/sitemap.xml" />
          </div>
          <button type="button" onClick={addRule} className={btnSecondary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add rule group</span>
          </button>
        </div>

        {out.warnings.length > 0 && (
          <ul className="space-y-1 rounded-lg border border-[var(--status-warn)]/35 bg-[var(--status-warn-bg)] px-4 py-3 text-xs text-[var(--status-warn)]">
            {out.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="robots-output" className="text-xs font-semibold text-[var(--text-secondary)]">Preview robots.txt</label>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton value={out.content} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
              <DownloadButton value={out.content} filename="robots.txt" mimeType="text/plain;charset=utf-8" label={dict.actions.download} onDownload={triggerFileDownload} />
              <button type="button" onClick={() => onSendToTool('xml-sitemap-generator', sitemapUrl)} className={btnSecondary}>
                <span>{dict.actions.sendTo} XML Sitemap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="robots-output" rows={9} readOnly value={out.content} className={monoClass} />
        </div>
      </div>
    );
  }

  // --- Tool 15: XML Sitemap Generator ---
  const sm = generateXmlSitemap(sitemapInput, {
    defaultLastMod,
    defaultChangeFreq: defaultFreq,
    defaultPriority,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setSitemapInput(SITEMAP_EXAMPLE)} className={btnSecondary}>
          {dict.actions.example}
        </button>
        <button type="button" onClick={() => setSitemapInput('')} className={btnSecondary}>
          <Trash2 className="h-3.5 w-3.5" />
          <span>{dict.actions.clear}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="sm-lastmod" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Default lastmod (optional)</label>
          <input id="sm-lastmod" type="date" className={fieldClass} value={defaultLastMod} onChange={(e) => setDefaultLastMod(e.target.value)} />
        </div>
        <div>
          <label htmlFor="sm-freq" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Changefreq</label>
          <select id="sm-freq" className={fieldClass} value={defaultFreq} onChange={(e) => setDefaultFreq(e.target.value as '' | 'daily' | 'weekly' | 'monthly' | 'yearly')}>
            <option value="">Omit</option>
            <option value="daily">daily</option>
            <option value="weekly">weekly</option>
            <option value="monthly">monthly</option>
            <option value="yearly">yearly</option>
          </select>
        </div>
        <div>
          <label htmlFor="sm-priority" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Priority (0.0–1.0)</label>
          <input id="sm-priority" className={fieldClass} value={defaultPriority} onChange={(e) => setDefaultPriority(e.target.value)} placeholder="0.8" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="sm-input" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            URLs (one per line, optional comma + YYYY-MM-DD)
          </label>
          <textarea
            id="sm-input"
            rows={10}
            value={sitemapInput}
            onChange={(e) => setSitemapInput(e.target.value)}
            placeholder="https://example.com/"
            className={monoClass}
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="sm-output" className="text-xs font-semibold text-[var(--text-secondary)]">
              Generated sitemap.xml ({sm.validCount} valid)
            </label>
            <div className="flex items-center gap-2">
              <CopyButton value={sm.xml} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
              <DownloadButton value={sm.xml} filename="sitemap.xml" mimeType="application/xml;charset=utf-8" label={dict.actions.download} onDownload={triggerFileDownload} />
            </div>
          </div>
          <textarea id="sm-output" rows={10} readOnly value={sm.xml} className={monoClass} />
        </div>
      </div>

      {(sm.invalidEntries.length > 0 || sm.warnings.length > 0) && (
        <div className="space-y-1 rounded-lg border border-[var(--status-warn)]/35 bg-[var(--status-warn-bg)] px-4 py-3 text-xs text-[var(--status-warn)]">
          {sm.invalidEntries.length > 0 && (
            <p>Skipped {sm.invalidEntries.length} invalid URL(s): {sm.invalidEntries.join(', ')}</p>
          )}
          {sm.warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
        </div>
      )}
    </div>
  );
}
