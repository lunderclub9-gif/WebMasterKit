import { escapeXml, isSafeHttpUrl } from './types';

export interface SitemapOptions {
  defaultLastMod?: string;
  defaultChangeFreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never' | '';
  defaultPriority?: string;
}

export interface SitemapOutput {
  ok: boolean;
  xml: string;
  validCount: number;
  invalidEntries: string[];
  warnings: string[];
}

export const SITEMAP_EXAMPLE = `https://example.com/
https://example.com/tools
https://example.com/tools/json-formatter
https://example.com/tools/meta-tag-generator, 2026-12-30`;

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

export function generateXmlSitemap(rawInput: string, options: SitemapOptions = {}): SitemapOutput {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      ok: false,
      xml: '',
      validCount: 0,
      invalidEntries: [],
      warnings: ['Enter at least one http:// or https:// URL to generate a sitemap.'],
    };
  }

  const seen = new Set<string>();
  const invalidEntries: string[] = [];
  const warnings: string[] = [];
  const urlNodes: string[] = [];

  if (lines.length > 50000) {
    warnings.push('The XML sitemap protocol limits a single sitemap file to 50,000 URLs.');
  }

  for (const line of lines.slice(0, 50000)) {
    const parts = line.split(',').map((p) => p.trim());
    const url = parts[0];
    const lineDate = parts[1];

    if (!isSafeHttpUrl(url)) {
      invalidEntries.push(line);
      continue;
    }
    if (seen.has(url)) {
      warnings.push(`Skipped duplicate URL: ${url}`);
      continue;
    }
    seen.add(url);

    const lastmodCandidate = lineDate || options.defaultLastMod?.trim() || '';
    const nodeLines: string[] = ['  <url>', `    <loc>${escapeXml(url)}</loc>`];

    if (lastmodCandidate) {
      if (isValidIsoDate(lastmodCandidate)) {
        nodeLines.push(`    <lastmod>${lastmodCandidate}</lastmod>`);
      } else {
        warnings.push(`Ignored invalid lastmod date "${lastmodCandidate}" for ${url} (use YYYY-MM-DD).`);
      }
    }

    if (options.defaultChangeFreq) {
      nodeLines.push(`    <changefreq>${options.defaultChangeFreq}</changefreq>`);
    }

    if (options.defaultPriority && options.defaultPriority.trim()) {
      const p = Number(options.defaultPriority.trim());
      if (!Number.isNaN(p) && p >= 0 && p <= 1) {
        nodeLines.push(`    <priority>${p.toFixed(1)}</priority>`);
      } else {
        warnings.push(`Ignored invalid priority "${options.defaultPriority}" (must be between 0.0 and 1.0).`);
      }
    }

    nodeLines.push('  </url>');
    urlNodes.push(nodeLines.join('\n'));
  }

  if (urlNodes.length === 0) {
    return {
      ok: false,
      xml: '',
      validCount: 0,
      invalidEntries,
      warnings: ['No valid http:// or https:// URLs were found.'],
    };
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlNodes,
    '</urlset>',
  ].join('\n');

  return {
    ok: true,
    xml,
    validCount: urlNodes.length,
    invalidEntries,
    warnings,
  };
}
