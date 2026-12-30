import { isSafeHttpUrl } from './types';

export interface RobotsRule {
  id: string;
  userAgent: string;
  allow: string;
  disallow: string;
  crawlDelay?: string;
}

export interface RobotsOutput {
  content: string;
  warnings: string[];
}

export const DEFAULT_ROBOTS_RULES: RobotsRule[] = [
  {
    id: 'default-all',
    userAgent: '*',
    allow: '/',
    disallow: '/admin/\n/private/',
    crawlDelay: '',
  },
];

export function generateRobotsTxt(rules: RobotsRule[], sitemapUrl: string): RobotsOutput {
  const warnings: string[] = [];
  const blocks: string[] = [];

  for (const rule of rules) {
    const agent = rule.userAgent.trim();
    if (!agent) {
      warnings.push('A rule block has an empty User-agent and was skipped.');
      continue;
    }
    const lines: string[] = [`User-agent: ${agent}`];

    const allowLines = rule.allow
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const disallowLines = rule.disallow
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (const path of allowLines) {
      if (!path.startsWith('/')) {
        warnings.push(`Allow path "${path}" should normally start with "/".`);
      }
      lines.push(`Allow: ${path}`);
    }
    for (const path of disallowLines) {
      if (!path.startsWith('/')) {
        warnings.push(`Disallow path "${path}" should normally start with "/".`);
      }
      if (path === '/' && agent === '*') {
        warnings.push('Disallow: / for User-agent: * asks compliant crawlers not to crawl the entire site.');
      }
      lines.push(`Disallow: ${path}`);
    }

    if (rule.crawlDelay && rule.crawlDelay.trim()) {
      const delayNum = Number(rule.crawlDelay.trim());
      if (Number.isNaN(delayNum) || delayNum < 0) {
        warnings.push(`Crawl-delay "${rule.crawlDelay}" must be a non-negative number.`);
      } else {
        lines.push(`Crawl-delay: ${delayNum}`);
      }
    }

    blocks.push(lines.join('\n'));
  }

  const trimmedSitemap = sitemapUrl.trim();
  if (trimmedSitemap) {
    if (!isSafeHttpUrl(trimmedSitemap)) {
      warnings.push('Sitemap URL should be a complete http:// or https:// URL.');
    } else {
      blocks.push(`Sitemap: ${trimmedSitemap}`);
    }
  }

  return {
    content: blocks.join('\n\n'),
    warnings,
  };
}
