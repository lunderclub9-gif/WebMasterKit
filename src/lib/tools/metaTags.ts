import { escapeXml, isSafeHttpUrl } from './types';

export interface MetaTagInput {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  author: string;
  ogType: 'website' | 'article';
  ogImage: string;
  twitterCard: 'summary_large_image' | 'summary';
  siteName: string;
}

export interface MetaTagOutput {
  html: string;
  warnings: string[];
  titleLength: number;
  descriptionLength: number;
}

export const META_TAG_EXAMPLE: MetaTagInput = {
  title: 'WebMasterKit – Free Online Tools for Developers & SEO',
  description:
    'Format JSON, convert YAML and CSV, test regular expressions, and generate clean SEO metadata directly in your browser.',
  canonicalUrl: 'https://example.com/',
  robots: 'index, follow',
  author: 'WebMasterKit',
  ogType: 'website',
  ogImage: 'https://example.com/og-preview.jpg',
  twitterCard: 'summary_large_image',
  siteName: 'WebMasterKit',
};

export function generateMetaTags(input: MetaTagInput): MetaTagOutput {
  const title = input.title.trim();
  const description = input.description.trim();
  const canonical = input.canonicalUrl.trim();
  const ogImage = input.ogImage.trim();
  const author = input.author.trim();
  const siteName = input.siteName.trim();
  const warnings: string[] = [];

  if (!title) {
    warnings.push('Title is empty. Most pages benefit from a clear, descriptive title.');
  } else if (title.length < 25) {
    warnings.push(`Title is ${title.length} characters. Consider expanding to roughly 30–60 characters for clearer search snippets (guidance, not a ranking rule).`);
  } else if (title.length > 65) {
    warnings.push(`Title is ${title.length} characters. Search engines may truncate titles beyond ~60 characters in some layouts.`);
  }

  if (!description) {
    warnings.push('Meta description is empty. A concise summary helps readers understand the page before clicking.');
  } else if (description.length < 70) {
    warnings.push(`Description is ${description.length} characters. Around 120–160 characters is a common practical guideline.`);
  } else if (description.length > 165) {
    warnings.push(`Description is ${description.length} characters. Longer descriptions may be shortened in search results.`);
  }

  if (canonical && !isSafeHttpUrl(canonical)) {
    warnings.push('Canonical URL should be a full http:// or https:// URL.');
  }
  if (ogImage && !isSafeHttpUrl(ogImage)) {
    warnings.push('Open Graph image URL should use http:// or https://.');
  }

  const lines: string[] = [];
  if (title) lines.push(`<title>${escapeXml(title)}</title>`);
  if (description) lines.push(`<meta name="description" content="${escapeXml(description)}" />`);
  if (author) lines.push(`<meta name="author" content="${escapeXml(author)}" />`);
  if (input.robots.trim()) lines.push(`<meta name="robots" content="${escapeXml(input.robots.trim())}" />`);
  if (canonical && isSafeHttpUrl(canonical)) {
    lines.push(`<link rel="canonical" href="${escapeXml(canonical)}" />`);
  }

  lines.push('');
  lines.push(`<!-- Open Graph -->`);
  lines.push(`<meta property="og:type" content="${escapeXml(input.ogType)}" />`);
  if (siteName) lines.push(`<meta property="og:site_name" content="${escapeXml(siteName)}" />`);
  if (title) lines.push(`<meta property="og:title" content="${escapeXml(title)}" />`);
  if (description) lines.push(`<meta property="og:description" content="${escapeXml(description)}" />`);
  if (canonical && isSafeHttpUrl(canonical)) lines.push(`<meta property="og:url" content="${escapeXml(canonical)}" />`);
  if (ogImage && isSafeHttpUrl(ogImage)) lines.push(`<meta property="og:image" content="${escapeXml(ogImage)}" />`);

  lines.push('');
  lines.push(`<!-- Twitter / X Card -->`);
  lines.push(`<meta name="twitter:card" content="${escapeXml(input.twitterCard)}" />`);
  if (title) lines.push(`<meta name="twitter:title" content="${escapeXml(title)}" />`);
  if (description) lines.push(`<meta name="twitter:description" content="${escapeXml(description)}" />`);
  if (ogImage && isSafeHttpUrl(ogImage)) lines.push(`<meta name="twitter:image" content="${escapeXml(ogImage)}" />`);

  return {
    html: lines.join('\n').trim(),
    warnings,
    titleLength: title.length,
    descriptionLength: description.length,
  };
}
