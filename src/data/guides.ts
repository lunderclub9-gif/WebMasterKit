export interface GuideArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
  relatedToolIds: string[];
}

export const GUIDES: GuideArticle[] = [
  {
    id: 'local-first-privacy',
    title: 'Why Local-First Processing Matters for Developer Tools',
    category: 'Privacy',
    readTime: '4 min read',
    summary:
      'Most formatting, validation, and encoding tasks never require uploading your payloads to a remote server.',
    sections: [
      {
        heading: 'The hidden risk of server-backed utilities',
        body: 'Developers routinely paste API responses, staging configs, CSV exports, and regex samples into web utilities. When those tools upload input to a cloud container, sensitive tokens, customer emails, or internal URLs leave your device unnecessarily.',
      },
      {
        heading: 'How WebMasterKit handles your data',
        body: 'All 15 utilities in WebMasterKit execute in JavaScript inside your browser tab. JSON parsing, YAML conversion, CSV parsing, Base64 encoding, and sitemap generation run locally with zero server uploads required.',
      },
    ],
    relatedToolIds: ['json-formatter', 'csv-json-converter', 'base64-codec'],
  },
  {
    id: 'technical-seo-checklist',
    title: 'Static Site Technical SEO Checklist',
    category: 'SEO',
    readTime: '5 min read',
    summary:
      'A realistic sequence for titles, canonicals, Open Graph tags, robots.txt, and XML sitemaps without myths or shortcuts.',
    sections: [
      {
        heading: 'Start with clear page metadata',
        body: 'Every indexable route should have a distinct title and concise description summarizing what a visitor gets. Character-length guidelines (roughly 30–60 for titles and 120–160 for descriptions) help prevent truncation—they are practical display tips, not strict ranking formulas.',
      },
      {
        heading: 'Separate crawl guidance from security',
        body: 'Your robots.txt file directs polite crawlers and points to your sitemap.xml. It is publicly readable and never secures admin areas. Keep sensitive endpoints behind real server-side authentication.',
      },
      {
        heading: 'Submit your sitemap honestly',
        body: 'After deploying on a custom domain, replace placeholder example URLs in sitemap.xml and robots.txt, verify every route returns HTTP 200, and register the sitemap in Google Search Console.',
      },
    ],
    relatedToolIds: ['meta-tag-generator', 'open-graph-preview', 'robots-txt-generator', 'xml-sitemap-generator'],
  },
  {
    id: 'multilingual-slugs',
    title: 'Handling French Accents and Clean URL Slugs',
    category: 'Content',
    readTime: '3 min read',
    summary:
      'Avoid broken percent-encoded paths by normalizing diacritics, ligatures, and punctuation consistently.',
    sections: [
      {
        heading: 'Unicode normalization explained',
        body: 'Using NFD decomposition separates accented characters like é into a base letter plus a combining mark, letting you drop combining accents cleanly while keeping readable ASCII characters. Ligatures such as œ and æ should be mapped explicitly.',
      },
      {
        heading: 'Avoid renaming live URLs silently',
        body: 'Once a page is published and linked externally, keep its slug stable or configure a permanent 301 redirect to avoid losing incoming links.',
      },
    ],
    relatedToolIds: ['slug-generator', 'url-codec', 'word-counter'],
  },
];
