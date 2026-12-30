import { escapeXml, isSafeHttpUrl } from './types';

export interface OpenGraphInput {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  siteName: string;
  type: 'website' | 'article';
}

export function extractDisplayDomain(rawUrl: string): string {
  if (!isSafeHttpUrl(rawUrl)) return 'example.com';
  try {
    return new URL(rawUrl.trim()).hostname.replace(/^www\./, '');
  } catch {
    return 'example.com';
  }
}

export function generateOpenGraphTags(input: OpenGraphInput): { html: string; warnings: string[] } {
  const warnings: string[] = [];
  const url = input.url.trim();
  const imageUrl = input.imageUrl.trim();

  if (url && !isSafeHttpUrl(url)) {
    warnings.push('Page URL must start with http:// or https://.');
  }
  if (imageUrl && !imageUrl.startsWith('/') && !isSafeHttpUrl(imageUrl)) {
    warnings.push('Image URL must be an absolute http:// or https:// URL for social platforms to fetch it.');
  }
  if (imageUrl && imageUrl.startsWith('/')) {
    warnings.push('Relative image paths work locally, but social networks require a full https:// URL when published.');
  }

  const lines: string[] = [
    `<meta property="og:type" content="${escapeXml(input.type)}" />`,
  ];
  if (input.siteName.trim()) {
    lines.push(`<meta property="og:site_name" content="${escapeXml(input.siteName.trim())}" />`);
  }
  if (input.title.trim()) {
    lines.push(`<meta property="og:title" content="${escapeXml(input.title.trim())}" />`);
  }
  if (input.description.trim()) {
    lines.push(`<meta property="og:description" content="${escapeXml(input.description.trim())}" />`);
  }
  if (url && isSafeHttpUrl(url)) {
    lines.push(`<meta property="og:url" content="${escapeXml(url)}" />`);
  }
  if (imageUrl && isSafeHttpUrl(imageUrl)) {
    lines.push(`<meta property="og:image" content="${escapeXml(imageUrl)}" />`);
  }

  return { html: lines.join('\n'), warnings };
}
